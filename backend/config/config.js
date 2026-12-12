const path = require('path');

const BACKEND_ROOT = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(BACKEND_ROOT, '..');
const DATA_DIR = path.join(BACKEND_ROOT, 'data');

const FILES = {
  users: path.join(DATA_DIR, 'users.json'),
  books: path.join(DATA_DIR, 'books.json'),
  borrowings: path.join(DATA_DIR, 'borrowings.json'),
  reservations: path.join(DATA_DIR, 'reservations.json'),
  reviews: path.join(DATA_DIR, 'reviews.json'),
  notifications: path.join(DATA_DIR, 'notifications.json'),
  contacts: path.join(DATA_DIR, 'contacts.json'),
  newsletter: path.join(DATA_DIR, 'newsletter.json'),
  resetTokens: path.join(DATA_DIR, 'reset_tokens.json')
};

const FRONTEND_DIR = path.join(PROJECT_ROOT, 'frontend');
const FRONTEND_DIST_DIR = path.join(FRONTEND_DIR, 'dist');
const FRONTEND_DIST_INDEX = path.join(FRONTEND_DIST_DIR, 'index.html');
const FRONTEND_IMAGES_DIR = path.join(FRONTEND_DIR, 'src', 'assets', 'images');
const FRONTEND_ICONS_DIR = path.join(FRONTEND_DIR, 'src', 'assets', 'icons');
const SEED_BOOKS_FILE = path.join(FRONTEND_DIR, 'src', 'data', 'books.json');

module.exports = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  BACKEND_ROOT,
  PROJECT_ROOT,
  DATA_DIR,
  FILES,
  FRONTEND_DIR,
  FRONTEND_DIST_DIR,
  FRONTEND_DIST_INDEX,
  FRONTEND_IMAGES_DIR,
  FRONTEND_ICONS_DIR,
  SEED_BOOKS_FILE
};
