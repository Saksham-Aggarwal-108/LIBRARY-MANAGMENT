const { FILES } = require('../config/config');
const { readJson, writeJson } = require('../models/jsonStore');

const NOTIFICATION_TYPES = {
  RETURN_REMINDER: 'RETURN_REMINDER',
  OVERDUE_ALERT: 'OVERDUE_ALERT',
  RESERVATION_AVAILABLE: 'RESERVATION_AVAILABLE',
  NEW_BOOK: 'NEW_BOOK',
  SYSTEM: 'SYSTEM'
};

const UPCOMING_REMINDER_DAYS = 3;

function normalizeDateMidnight(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function getDayDifference(dueDateStr, referenceDate = new Date()) {
  const due = normalizeDateMidnight(dueDateStr);
  const today = normalizeDateMidnight(referenceDate);
  const diffMs = due.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function buildNotificationRecord({
  userId,
  title,
  message,
  type,
  bookId = null,
  relatedId = null,
  coverImage = null,
  actionUrl = null,
  dedupKey = null
}) {
  const nowIso = new Date().toISOString();
  return {
    id: `ntf_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId,
    title,
    message,
    type,
    bookId,
    relatedId,
    coverImage,
    actionUrl,
    createdAt: nowIso,
    updatedAt: nowIso,
    isRead: false,
    resolved: false,
    isDeleted: false,
    dedupKey
  };
}

function formatPublicNotification(n) {
  return {
    id: n.id,
    userId: n.userId,
    title: n.title,
    message: n.message,
    type: n.type,
    bookId: n.bookId ?? null,
    relatedId: n.relatedId ?? null,
    coverImage: n.coverImage || null,
    actionUrl: n.actionUrl || null,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt || n.createdAt,
    isRead: Boolean(n.isRead),
    resolved: Boolean(n.resolved)
  };
}

function upsertByDedupKey(notifications, record) {
  if (record.dedupKey && notifications.some((n) => n.dedupKey === record.dedupKey)) {
    return false;
  }
  notifications.unshift(record);
  return true;
}

/**
 * Evaluates all active borrowings & reservations and idempotently persists
 * RETURN_REMINDER, OVERDUE_ALERT, and RESERVATION_AVAILABLE notifications.
 */
function processScheduledNotifications(referenceDate = new Date()) {
  const books = readJson(FILES.books, []);
  const borrowings = readJson(FILES.borrowings, []);
  const reservations = readJson(FILES.reservations, []);
  const notifications = readJson(FILES.notifications, []);

  let changed = false;

  const activeBorrowedBookIds = new Set(
    borrowings
      .filter((b) => b.status === 'Issued' && !b.returnDate)
      .map((b) => b.bookId)
  );

  // 1. Evaluate borrowings for RETURN_REMINDER, OVERDUE_ALERT, and returned updates
  for (const borrowing of borrowings) {
    if (!borrowing.userId) continue;
    const isReturned = borrowing.status === 'Returned' || Boolean(borrowing.returnDate);

    if (isReturned) {
      for (const n of notifications) {
        if (
          n.relatedId === borrowing.id &&
          !n.resolved &&
          (n.type === NOTIFICATION_TYPES.OVERDUE_ALERT ||
            n.type === NOTIFICATION_TYPES.RETURN_REMINDER)
        ) {
          n.resolved = true;
          n.isRead = true;
          n.updatedAt = new Date().toISOString();
          if (n.type === NOTIFICATION_TYPES.OVERDUE_ALERT) {
            n.title = 'Overdue Book Returned';
            n.message = `"${borrowing.bookTitle}" was returned on ${borrowing.returnDate}. Overdue notice resolved.`;
          }
          changed = true;
        }
      }
      continue;
    }

    const daysLeft = getDayDifference(borrowing.dueDate, referenceDate);

    // Upcoming Return Reminder (0 <= daysLeft <= UPCOMING_REMINDER_DAYS)
    if (daysLeft >= 0 && daysLeft <= UPCOMING_REMINDER_DAYS) {
      const dueTiming =
        daysLeft === 0
          ? 'today'
          : daysLeft === 1
          ? 'tomorrow'
          : `in ${daysLeft} days`;
      const created = upsertByDedupKey(
        notifications,
        buildNotificationRecord({
          userId: borrowing.userId,
          title: 'Upcoming Return Reminder',
          message: `"${borrowing.bookTitle}" is due ${dueTiming} (Due date: ${borrowing.dueDate}).`,
          type: NOTIFICATION_TYPES.RETURN_REMINDER,
          bookId: borrowing.bookId,
          relatedId: borrowing.id,
          actionUrl: '/dashboard/issued',
          dedupKey: `reminder:${borrowing.id}`
        })
      );
      if (created) changed = true;
    }

    // Overdue Book Alert (daysLeft < 0)
    if (daysLeft < 0) {
      const overdueDays = Math.abs(daysLeft);
      const dedupKey = `overdue:${borrowing.id}`;
      const existing = notifications.find((n) => n.dedupKey === dedupKey);
      const expectedMsg = `"${borrowing.bookTitle}" was due on ${borrowing.dueDate} and is ${overdueDays} ${
        overdueDays === 1 ? 'day' : 'days'
      } overdue.`;

      if (!existing) {
        notifications.unshift(
          buildNotificationRecord({
            userId: borrowing.userId,
            title: 'Overdue Book Alert',
            message: expectedMsg,
            type: NOTIFICATION_TYPES.OVERDUE_ALERT,
            bookId: borrowing.bookId,
            relatedId: borrowing.id,
            actionUrl: '/dashboard/issued',
            dedupKey
          })
        );
        changed = true;
      } else if (!existing.resolved && existing.message !== expectedMsg) {
        existing.message = expectedMsg;
        existing.updatedAt = new Date().toISOString();
        changed = true;
      }
    }
  }

  // 2. Evaluate Reservation Availability Queue (FIFO order per book)
  const activeReservationsByBook = new Map();
  for (const res of reservations) {
    if (res.status === 'Active') {
      if (!activeReservationsByBook.has(res.bookId)) {
        activeReservationsByBook.set(res.bookId, []);
      }
      activeReservationsByBook.get(res.bookId).push(res);
    } else {
      // Mark existing availability alert resolved when fulfilled, cancelled, or expired
      const existingAvail = notifications.find(
        (n) =>
          n.relatedId === res.id &&
          n.type === NOTIFICATION_TYPES.RESERVATION_AVAILABLE &&
          !n.resolved
      );
      if (existingAvail) {
        existingAvail.resolved = true;
        existingAvail.isRead = true;
        existingAvail.updatedAt = new Date().toISOString();
        existingAvail.message = `"${res.bookTitle}" reservation status updated to ${res.status}.`;
        changed = true;
      }
    }
  }

  for (const [bookId, queue] of activeReservationsByBook.entries()) {
    const book = books.find((b) => b.id === bookId);
    const isAvailable =
      Boolean(book) && !activeBorrowedBookIds.has(bookId) && book.availability !== false;

    if (!isAvailable || queue.length === 0) continue;

    // Sort FIFO: oldest reserveDate / original insertion first
    const orderedQueue = [...queue].sort((a, b) => {
      const dateCmp = String(a.reserveDate || '').localeCompare(String(b.reserveDate || ''));
      if (dateCmp !== 0) return dateCmp;
      return String(a.id).localeCompare(String(b.id));
    });

    const firstEligible = orderedQueue[0];
    const created = upsertByDedupKey(
      notifications,
      buildNotificationRecord({
        userId: firstEligible.userId,
        title: 'Reserved Book Now Available',
        message: `"${firstEligible.bookTitle}" is now available for borrowing at the library.`,
        type: NOTIFICATION_TYPES.RESERVATION_AVAILABLE,
        bookId: firstEligible.bookId,
        relatedId: firstEligible.id,
        coverImage: book.cover || null,
        actionUrl: `/books/${firstEligible.bookId}`,
        dedupKey: `reservation:${firstEligible.id}:available`
      })
    );
    if (created) changed = true;
  }

  if (changed) {
    writeJson(FILES.notifications, notifications);
  }

  return notifications;
}

/**
 * Generates NEW_BOOK notifications for all registered members when a new book is added by admin.
 */
function notifyNewBookAdded(book) {
  if (!book || !book.id) return [];
  const users = readJson(FILES.users, []);
  const notifications = readJson(FILES.notifications, []);
  const createdList = [];

  for (const user of users) {
    const record = buildNotificationRecord({
      userId: user.id,
      title: 'New Book Added to Catalog',
      message: `"${book.title}" by ${book.author} has been added to BookNest.`,
      type: NOTIFICATION_TYPES.NEW_BOOK,
      bookId: book.id,
      relatedId: String(book.id),
      coverImage: book.cover || null,
      actionUrl: `/books/${book.id}`,
      dedupKey: `newbook:${book.id}:${user.id}`
    });

    if (upsertByDedupKey(notifications, record)) {
      createdList.push(formatPublicNotification(record));
    }
  }

  if (createdList.length > 0) {
    writeJson(FILES.notifications, notifications);
  }

  return createdList;
}

function getUserNotifications(userId, filterType = null) {
  const notifications = readJson(FILES.notifications, []);
  let userList = notifications
    .filter((n) => n.userId === userId && !n.isDeleted)
    .map(formatPublicNotification)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (filterType === 'unread') {
    userList = userList.filter((n) => !n.isRead);
  } else if (filterType && Object.values(NOTIFICATION_TYPES).includes(filterType)) {
    userList = userList.filter((n) => n.type === filterType);
  }

  return userList;
}

function getUnreadCount(userId) {
  const notifications = readJson(FILES.notifications, []);
  return notifications.filter((n) => n.userId === userId && !n.isDeleted && !n.isRead).length;
}

function markAsRead(notificationId, userId) {
  const notifications = readJson(FILES.notifications, []);
  const idx = notifications.findIndex((n) => n.id === notificationId && !n.isDeleted);

  if (idx === -1) {
    return { status: 404, error: 'Notification not found.' };
  }

  if (notifications[idx].userId !== userId) {
    return { status: 403, error: 'You are not authorized to access this notification.' };
  }

  if (!notifications[idx].isRead) {
    notifications[idx].isRead = true;
    notifications[idx].updatedAt = new Date().toISOString();
    writeJson(FILES.notifications, notifications);
  }

  return {
    status: 200,
    notification: formatPublicNotification(notifications[idx]),
    unreadCount: notifications.filter((n) => n.userId === userId && !n.isDeleted && !n.isRead).length
  };
}

function markAllAsRead(userId) {
  const notifications = readJson(FILES.notifications, []);
  let updatedCount = 0;
  const nowIso = new Date().toISOString();

  for (const n of notifications) {
    if (n.userId === userId && !n.isDeleted && !n.isRead) {
      n.isRead = true;
      n.updatedAt = nowIso;
      updatedCount++;
    }
  }

  if (updatedCount > 0) {
    writeJson(FILES.notifications, notifications);
  }

  return { updatedCount, unreadCount: 0 };
}

function deleteNotification(notificationId, userId) {
  const notifications = readJson(FILES.notifications, []);
  const idx = notifications.findIndex((n) => n.id === notificationId && !n.isDeleted);

  if (idx === -1) {
    return { status: 404, error: 'Notification not found.' };
  }

  if (notifications[idx].userId !== userId) {
    return { status: 403, error: 'You are not authorized to delete this notification.' };
  }

  notifications[idx].isDeleted = true;
  notifications[idx].isRead = true;
  notifications[idx].updatedAt = new Date().toISOString();
  writeJson(FILES.notifications, notifications);

  return {
    status: 200,
    unreadCount: notifications.filter((n) => n.userId === userId && !n.isDeleted && !n.isRead).length
  };
}

function clearUserNotifications(userId) {
  const notifications = readJson(FILES.notifications, []);
  const nowIso = new Date().toISOString();
  let removedCount = 0;

  for (const n of notifications) {
    if (n.userId === userId && !n.isDeleted) {
      n.isDeleted = true;
      n.isRead = true;
      n.updatedAt = nowIso;
      removedCount++;
    }
  }

  if (removedCount > 0) {
    writeJson(FILES.notifications, notifications);
  }

  return { removedCount, unreadCount: 0 };
}

module.exports = {
  NOTIFICATION_TYPES,
  UPCOMING_REMINDER_DAYS,
  processScheduledNotifications,
  notifyNewBookAdded,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearUserNotifications
};
