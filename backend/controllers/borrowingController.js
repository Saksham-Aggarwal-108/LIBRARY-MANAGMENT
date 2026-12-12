const { FILES } = require('../config/config');
const { readJson, writeJson } = require('../models/jsonStore');
const { getBooksWithAvailability } = require('../services/catalogService');
const { runNotificationCheck } = require('../services/notificationScheduler');

function borrowBook(req, res) {
  try {
    const bookId = parseInt(req.params.id, 10);
    const books = getBooksWithAvailability();
    const book = books.find((b) => b.id === bookId);

    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found in library inventory.' });
    }

    if (!book.availability) {
      return res.status(400).json({
        success: false,
        message: 'This book is currently unavailable or out of stock.'
      });
    }

    const borrowings = readJson(FILES.borrowings, []);
    const alreadyBorrowed = borrowings.some(
      (b) => b.userId === req.user.userId && b.bookId === bookId && b.status === 'Issued'
    );
    if (alreadyBorrowed) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active loan for this book.'
      });
    }

    const now = new Date();
    const issueDateStr = now.toISOString().split('T')[0];
    const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const dueDateStr = dueDate.toISOString().split('T')[0];

    const newBorrowing = {
      id: `brw_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: req.user.userId,
      username: req.user.username,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      issueDate: issueDateStr,
      dueDate: dueDateStr,
      returnDate: null,
      status: 'Issued'
    };

    borrowings.unshift(newBorrowing);
    writeJson(FILES.borrowings, borrowings);

    const reservations = readJson(FILES.reservations, []);
    const resIdx = reservations.findIndex(
      (r) => r.userId === req.user.userId && r.bookId === bookId && r.status === 'Active'
    );
    if (resIdx !== -1) {
      reservations[resIdx].status = 'Fulfilled';
      writeJson(FILES.reservations, reservations);
    }

    runNotificationCheck();

    return res.status(201).json({
      success: true,
      message: `"${book.title}" borrowed successfully! Due on ${dueDateStr}.`,
      borrowing: newBorrowing
    });
  } catch (err) {
    console.error('Borrow error:', err);
    return res.status(500).json({ success: false, message: 'Failed to borrow book.' });
  }
}

function reserveBook(req, res) {
  try {
    const bookId = parseInt(req.params.id, 10);
    const books = getBooksWithAvailability();
    const book = books.find((b) => b.id === bookId);

    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const borrowings = readJson(FILES.borrowings, []);
    const userAlreadyHasBook = borrowings.some(
      (b) => b.userId === req.user.userId && b.bookId === bookId && b.status === 'Issued'
    );
    if (userAlreadyHasBook) {
      return res.status(400).json({
        success: false,
        message: 'You already have this book borrowed.'
      });
    }

    const reservations = readJson(FILES.reservations, []);
    const alreadyReserved = reservations.some(
      (r) => r.userId === req.user.userId && r.bookId === bookId && r.status === 'Active'
    );
    if (alreadyReserved) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active reservation for this book.'
      });
    }

    const newReservation = {
      id: `res_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: req.user.userId,
      username: req.user.username,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      reserveDate: new Date().toISOString().split('T')[0],
      status: 'Active'
    };

    reservations.unshift(newReservation);
    writeJson(FILES.reservations, reservations);

    return res.status(201).json({
      success: true,
      message: `"${book.title}" reserved successfully! Check your dashboard for updates.`,
      reservation: newReservation
    });
  } catch (err) {
    console.error('Reserve error:', err);
    return res.status(500).json({ success: false, message: 'Failed to reserve book.' });
  }
}

function returnBook(req, res) {
  try {
    const borrowingId = req.params.id;
    const borrowings = readJson(FILES.borrowings, []);
    const index = borrowings.findIndex((b) => b.id === borrowingId);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Borrowing transaction not found.' });
    }

    const borrowing = borrowings[index];
    if (borrowing.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized action.' });
    }

    if (borrowing.status === 'Returned') {
      return res.status(400).json({ success: false, message: 'This book has already been returned.' });
    }

    borrowing.returnDate = new Date().toISOString().split('T')[0];
    borrowing.status = 'Returned';
    borrowings[index] = borrowing;
    writeJson(FILES.borrowings, borrowings);

    runNotificationCheck();

    return res.json({
      success: true,
      message: `"${borrowing.bookTitle}" returned successfully! Thank you.`,
      borrowing
    });
  } catch (err) {
    console.error('Return error:', err);
    return res.status(500).json({ success: false, message: 'Failed to process return.' });
  }
}

function cancelReservation(req, res) {
  try {
    const reservationId = req.params.id;
    const reservations = readJson(FILES.reservations, []);
    const index = reservations.findIndex((r) => r.id === reservationId);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Reservation not found.' });
    }

    const reservation = reservations[index];
    if (reservation.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized action.' });
    }

    if (reservation.status !== 'Active') {
      return res.status(400).json({ success: false, message: 'Reservation is not active.' });
    }

    reservation.status = 'Cancelled';
    reservations[index] = reservation;
    writeJson(FILES.reservations, reservations);

    runNotificationCheck();

    return res.json({
      success: true,
      message: `Reservation for "${reservation.bookTitle}" has been cancelled.`
    });
  } catch (err) {
    console.error('Cancel reservation error:', err);
    return res.status(500).json({ success: false, message: 'Failed to cancel reservation.' });
  }
}

function getDashboard(req, res) {
  try {
    const users = readJson(FILES.users, []);
    const user = users.find((u) => u.id === req.user.userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const allBorrowings = readJson(FILES.borrowings, []);
    const allReservations = readJson(FILES.reservations, []);

    const userBorrowings = allBorrowings.filter((b) => b.userId === user.id);
    const userReservations = allReservations.filter((r) => r.userId === user.id);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let issuedCount = 0;
    let returnedCount = 0;
    let overdueCount = 0;

    const processedBorrowings = userBorrowings.map((item) => {
      const due = new Date(item.dueDate);
      due.setHours(0, 0, 0, 0);
      const returned = item.returnDate ? new Date(item.returnDate) : null;

      let isOverdue = false;
      let daysLeft = 0;

      if (item.status === 'Returned' || returned) {
        returnedCount++;
      } else {
        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        daysLeft = diffDays;

        if (diffDays < 0) {
          overdueCount++;
          isOverdue = true;
        } else {
          issuedCount++;
        }
      }

      return {
        ...item,
        isOverdue,
        daysLeft
      };
    });

    const activeReservations = userReservations.filter((r) => r.status === 'Active');

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          cardId: user.cardId || req.user.cardId
        },
        stats: {
          issuedCount,
          returnedCount,
          overdueCount,
          reservedCount: activeReservations.length
        },
        borrowings: processedBorrowings,
        reservations: userReservations
      }
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve dashboard data.' });
  }
}

module.exports = {
  borrowBook,
  reserveBook,
  returnBook,
  cancelReservation,
  getDashboard
};
