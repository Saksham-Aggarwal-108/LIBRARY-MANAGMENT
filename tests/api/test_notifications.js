/**
 * BookNest Smart Notification System — Backend API & Scheduler Test Suite
 * Tests reminders, overdue alerts, FIFO reservation availability, admin new-book
 * announcements, deduplication, ownership isolation, CRUD endpoints, and persistence.
 */

const fs = require('fs');
const { FILES } = require('../../backend/config/config');
const { readJson, writeJson } = require('../../backend/models/jsonStore');
const { processScheduledNotifications, NOTIFICATION_TYPES } = require('../../backend/services/notificationService');

const BASE_URL = 'http://localhost:3000/api';

let passed = 0;
let failed = 0;

function verify(name, condition, details = '') {
  if (condition) {
    passed++;
    console.log(`✅ PASS: ${name}${details ? ` (${details})` : ''}`);
  } else {
    failed++;
    console.error(`❌ FAIL: ${name}${details ? ` (${details})` : ''}`);
  }
}

async function apiCall(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return { status: res.status, data };
}

async function login(username, password) {
  const res = await apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  return res.data?.token;
}

async function run() {
  console.log('======================================================');
  console.log('   STARTING SMART NOTIFICATION BACKEND TEST SUITE     ');
  console.log('======================================================\n');

  // Snapshot data files so test mutations leave seeded state clean afterward
  const backupBooks = fs.readFileSync(FILES.books, 'utf8');
  const backupBorrowings = fs.readFileSync(FILES.borrowings, 'utf8');
  const backupReservations = fs.readFileSync(FILES.reservations, 'utf8');
  const backupNotifications = fs.existsSync(FILES.notifications)
    ? fs.readFileSync(FILES.notifications, 'utf8')
    : '[]';

  try {
    const studentToken = await login('student', 'student123');
    const adminToken = await login('librarian', 'admin123');
    verify('Student and Librarian/Admin login succeeded', Boolean(studentToken && adminToken));

    // 1. Auth guard on /api/notifications
    const guestRes = await apiCall('/notifications');
    verify('Guest GET /notifications rejected with 401', guestRes.status === 401);

    // 2. Test RETURN_REMINDER for borrowing approaching due date (daysLeft = 2)
    // Add temporary active borrowing due 2 days from now
    const borrowings = readJson(FILES.borrowings, []);
    const twoDaysAhead = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const upcomingLoan = {
      id: `brw_notif_upcoming_${Date.now()}`,
      userId: 'usr_student_01',
      username: 'student',
      bookId: 6,
      bookTitle: 'Harry Potter',
      bookAuthor: 'J. K. Rowling',
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: twoDaysAhead,
      returnDate: null,
      status: 'Issued'
    };
    borrowings.unshift(upcomingLoan);
    writeJson(FILES.borrowings, borrowings);

    const list1 = await apiCall('/notifications', {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const reminder = list1.data?.data?.find(
      (n) => n.relatedId === upcomingLoan.id && n.type === NOTIFICATION_TYPES.RETURN_REMINDER
    );
    verify(
      'Upcoming Return Reminder created automatically before due date',
      Boolean(reminder && reminder.message.includes('Harry Potter') && reminder.message.includes(twoDaysAhead))
    );

    // 3. Test OVERDUE_ALERT on real overdue seeded borrowings
    const overdueAlert = list1.data?.data?.find(
      (n) => n.type === NOTIFICATION_TYPES.OVERDUE_ALERT && n.message.includes('overdue')
    );
    verify('Overdue Book Alert generated for past-due active loan', Boolean(overdueAlert));

    // 4. Duplicate prevention across consecutive runs
    processScheduledNotifications();
    processScheduledNotifications();
    const list2 = await apiCall('/notifications', {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const reminderCount = list2.data?.data?.filter(
      (n) => n.relatedId === upcomingLoan.id && n.type === NOTIFICATION_TYPES.RETURN_REMINDER
    ).length;
    verify('Duplicate reminders prevented across repeated checks', reminderCount === 1);

    // 5. Return borrowing -> resolves OVERDUE / stops new reminders, AND notifies reserved user in FIFO queue
    // Create reservation on book 6 by librarian (student currently holds book 6)
    await apiCall('/books/6/reserve', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const returnRes = await apiCall(`/borrowings/${upcomingLoan.id}/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    verify('Returning upcoming loan succeeds cleanly', returnRes.status === 200);

    const adminNotifsAfterReturn = await apiCall('/notifications', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const resAvail = adminNotifsAfterReturn.data?.data?.find(
      (n) => n.type === NOTIFICATION_TYPES.RESERVATION_AVAILABLE && n.bookId === 6
    );
    verify(
      'Reservation availability notification sent to eligible user when returned',
      Boolean(resAvail && resAvail.message.includes('Harry Potter'))
    );

    // 6. Admin adds new book -> NEW_BOOK notification created; student gets 403 trying POST /books
    const nonAdminBookRes = await apiCall('/books', {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ title: 'Unauthorized Book', author: 'Someone' })
    });
    verify('Non-admin POST /books rejected with 403', nonAdminBookRes.status === 403);

    const adminBookRes = await apiCall('/books', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Clean Architecture',
        author: 'Robert C. Martin',
        category: 'Technology',
        cover: '/assets/images/books/book8.jpg'
      })
    });
    verify('Admin POST /books succeeds (201) and emits NEW_BOOK notifications', adminBookRes.status === 201 && adminBookRes.data?.notificationsCreated >= 2);

    const studentNotifsWithNewBook = await apiCall('/notifications', {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const newBookNotif = studentNotifsWithNewBook.data?.data?.find(
      (n) => n.type === NOTIFICATION_TYPES.NEW_BOOK && n.bookId === adminBookRes.data.data.id
    );
    verify(
      'User receives NEW_BOOK notification with book actionUrl and coverImage',
      Boolean(newBookNotif && newBookNotif.actionUrl === `/books/${adminBookRes.data.data.id}` && newBookNotif.coverImage)
    );

    // 7. User isolation: admin cannot read-mark or delete student notification
    const crossRead = await apiCall(`/notifications/${newBookNotif.id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const crossDelete = await apiCall(`/notifications/${newBookNotif.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    verify('Cross-user mark-read blocked with 403', crossRead.status === 403);
    verify('Cross-user delete blocked with 403', crossDelete.status === 403);

    // 8. Unread count, mark one read, mark all read, delete, clear all
    const unreadRes = await apiCall('/notifications/unread-count', {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    verify('GET /notifications/unread-count returns unread tally', unreadRes.status === 200 && unreadRes.data?.unreadCount > 0);

    const markOneRes = await apiCall(`/notifications/${newBookNotif.id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    verify('PATCH /notifications/:id/read marks single notification read', markOneRes.status === 200 && markOneRes.data?.notification?.isRead === true);

    const markAllRes = await apiCall('/notifications/read-all', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    verify('PATCH /notifications/read-all sets unreadCount to 0', markAllRes.status === 200 && markAllRes.data?.unreadCount === 0);

    const delOneRes = await apiCall(`/notifications/${newBookNotif.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    verify('DELETE /notifications/:id deletes owned notification', delOneRes.status === 200);

    const clearRes = await apiCall('/notifications', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const afterClear = await apiCall('/notifications', {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    verify(
      'DELETE /notifications clears all notifications for user',
      clearRes.status === 200 && Array.isArray(afterClear.data?.data) && afterClear.data.data.length === 0
    );

    // 9. Notifications persist directly in backend/data/notifications.json
    const persistedRaw = readJson(FILES.notifications, []);
    verify(
      'Admin notifications remain persisted in backend/data/notifications.json',
      persistedRaw.some((n) => n.userId === 'usr_librarian_01' && !n.isDeleted)
    );
  } finally {
    // Restore original clean JSON datasets
    fs.writeFileSync(FILES.books, backupBooks, 'utf8');
    fs.writeFileSync(FILES.borrowings, backupBorrowings, 'utf8');
    fs.writeFileSync(FILES.reservations, backupReservations, 'utf8');
    fs.writeFileSync(FILES.notifications, backupNotifications, 'utf8');
  }

  console.log('\n======================================================');
  console.log(`NOTIFICATION BACKEND SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================');
  process.exit(failed > 0 ? 1 : 0);
}

run();
