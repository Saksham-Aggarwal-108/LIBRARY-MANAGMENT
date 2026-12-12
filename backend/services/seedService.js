const fs = require('fs');
const { FILES, SEED_BOOKS_FILE } = require('../config/config');
const { ensureDataDir, readJson, writeJson } = require('../models/jsonStore');
const { hashPassword } = require('../utils/passwordUtils');

function initSeedData() {
  ensureDataDir();

  if (!fs.existsSync(FILES.books)) {
    let initialBooks = [];
    if (fs.existsSync(SEED_BOOKS_FILE)) {
      try {
        initialBooks = JSON.parse(fs.readFileSync(SEED_BOOKS_FILE, 'utf8'));
      } catch (e) {
        console.error('Failed to parse original books.json', e);
      }
    }
    writeJson(FILES.books, initialBooks);
  }

  if (!fs.existsSync(FILES.reviews)) {
    writeJson(FILES.reviews, []);
  }

  if (!fs.existsSync(FILES.notifications)) {
    writeJson(FILES.notifications, []);
  }

  const users = readJson(FILES.users, []);
  let updated = false;

  if (!users.some((u) => u.username === 'student')) {
    users.push({
      id: 'usr_student_01',
      name: 'Jane Student',
      username: 'student',
      email: 'student@library.com',
      role: 'student',
      passwordHash: hashPassword('student123'),
      cardId: 'BN-98234-2026',
      createdAt: new Date().toISOString()
    });
    updated = true;
  }

  const existingLibrarian = users.find((u) => u.username === 'librarian');
  if (!existingLibrarian) {
    users.push({
      id: 'usr_librarian_01',
      name: 'Librarian Admin',
      username: 'librarian',
      email: 'admin@library.com',
      role: 'admin',
      passwordHash: hashPassword('admin123'),
      cardId: 'BN-10001-2026',
      createdAt: new Date().toISOString()
    });
    updated = true;
  } else if (existingLibrarian.role !== 'admin') {
    existingLibrarian.role = 'admin';
    updated = true;
  }

  if (updated) {
    writeJson(FILES.users, users);
  }

  let borrowings = readJson(FILES.borrowings, []);
  if (borrowings.length === 0) {
    borrowings = [
      {
        id: 'brw_1',
        userId: 'usr_student_01',
        username: 'student',
        bookId: 2,
        bookTitle: 'Merchant of Venice',
        bookAuthor: 'William Shakespeare',
        issueDate: '2026-07-15',
        dueDate: '2026-07-29',
        returnDate: null,
        status: 'Issued'
      },
      {
        id: 'brw_2',
        userId: 'usr_student_01',
        username: 'student',
        bookId: 1,
        bookTitle: 'Good Girls Guide To Murder',
        bookAuthor: 'Holly Jackson',
        issueDate: '2026-07-01',
        dueDate: '2026-07-15',
        returnDate: '2026-07-14',
        status: 'Returned'
      },
      {
        id: 'brw_3',
        userId: 'usr_student_01',
        username: 'student',
        bookId: 3,
        bookTitle: 'Ikigai',
        bookAuthor: 'Héctor García and Francesc Miralles',
        issueDate: '2026-07-02',
        dueDate: '2026-07-16',
        returnDate: null,
        status: 'Issued'
      },
      {
        id: 'brw_4',
        userId: 'usr_student_01',
        username: 'student',
        bookId: 5,
        bookTitle: 'Wings of Fire',
        bookAuthor: 'A. P. J. Abdul Kalam',
        issueDate: '2026-05-10',
        dueDate: '2026-05-24',
        returnDate: '2026-05-22',
        status: 'Returned'
      }
    ];
    writeJson(FILES.borrowings, borrowings);
  }

  readJson(FILES.reservations, []);
  readJson(FILES.contacts, []);
  readJson(FILES.newsletter, []);
  readJson(FILES.resetTokens, []);
}

module.exports = {
  initSeedData
};
