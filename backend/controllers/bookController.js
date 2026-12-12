const { FILES } = require('../config/config');
const { readJson, writeJson } = require('../models/jsonStore');
const { getBooksWithAvailability } = require('../services/catalogService');
const { notifyNewBookAdded } = require('../services/notificationService');

const MIN_RELIABLE_REVIEWS = 2;

function getAllBooks(req, res) {
  try {
    const books = getBooksWithAvailability();
    return res.json({ success: true, count: books.length, data: books });
  } catch (err) {
    console.error('Fetch books error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve books.' });
  }
}

function getBookById(req, res) {
  try {
    const bookId = parseInt(req.params.id, 10);
    const books = getBooksWithAvailability();
    const book = books.find((b) => b.id === bookId);

    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    return res.json({ success: true, data: book });
  } catch (err) {
    console.error('Fetch book error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve book.' });
  }
}

/**
 * Returns books ranked strictly by genuine user-submitted averageRating.
 * Prioritizes titles meeting MIN_RELIABLE_REVIEWS before single-review entries
 * so a single 5-star review never outranks sustained positive consensus.
 */
function getTopRatedBooks(req, res) {
  try {
    const limit = Math.max(1, Math.min(20, parseInt(req.query.limit, 10) || 6));
    const books = getBooksWithAvailability()
      .filter((b) => b.reviewCount > 0)
      .map((b) => ({
        ...b,
        meetsThreshold: b.reviewCount >= MIN_RELIABLE_REVIEWS
      }))
      .sort((a, b) => {
        if (a.meetsThreshold !== b.meetsThreshold) {
          return a.meetsThreshold ? -1 : 1;
        }
        if (b.averageRating !== a.averageRating) {
          return b.averageRating - a.averageRating;
        }
        return b.reviewCount - a.reviewCount;
      })
      .slice(0, limit);

    return res.json({
      success: true,
      minReviewThreshold: MIN_RELIABLE_REVIEWS,
      count: books.length,
      data: books
    });
  } catch (err) {
    console.error('Top rated books error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve top rated books.' });
  }
}

/**
 * Returns books ranked strictly by real borrowing transactions recorded in borrowings.json.
 */
function getMostPopularBooks(req, res) {
  try {
    const limit = Math.max(1, Math.min(20, parseInt(req.query.limit, 10) || 6));
    const books = getBooksWithAvailability()
      .filter((b) => b.borrowCount > 0)
      .sort((a, b) => {
        if (b.borrowCount !== a.borrowCount) {
          return b.borrowCount - a.borrowCount;
        }
        if (b.distinctBorrowerCount !== a.distinctBorrowerCount) {
          return b.distinctBorrowerCount - a.distinctBorrowerCount;
        }
        return b.averageRating - a.averageRating;
      })
      .slice(0, limit);

    return res.json({
      success: true,
      count: books.length,
      data: books
    });
  } catch (err) {
    console.error('Most popular books error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve most popular books.' });
  }
}

function createBook(req, res) {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const author = typeof req.body.author === 'string' ? req.body.author.trim() : '';
    const category = typeof req.body.category === 'string' ? req.body.category.trim() : 'General';
    const description =
      typeof req.body.description === 'string' ? req.body.description.trim() : '';

    if (!title || title.length < 2) {
      return res.status(400).json({ success: false, message: 'Book title is required.' });
    }
    if (!author || author.length < 2) {
      return res.status(400).json({ success: false, message: 'Book author is required.' });
    }

    const books = readJson(FILES.books, []);
    const maxId = books.reduce((max, b) => (Number(b.id) > max ? Number(b.id) : max), 0);
    const newBook = {
      id: maxId + 1,
      title,
      author,
      category,
      publishedYear: Number(req.body.publishedYear) || new Date().getFullYear(),
      isbn: typeof req.body.isbn === 'string' && req.body.isbn.trim() ? req.body.isbn.trim() : `978-0-00-${100000 + maxId + 1}`,
      pages: Number(req.body.pages) || 250,
      publisher: typeof req.body.publisher === 'string' && req.body.publisher.trim() ? req.body.publisher.trim() : 'BookNest Press',
      language: typeof req.body.language === 'string' && req.body.language.trim() ? req.body.language.trim() : 'English',
      availability: true,
      cover:
        typeof req.body.cover === 'string' && req.body.cover.trim()
          ? req.body.cover.trim()
          : '/assets/images/hero/library-cozy-desk.jpg',
      description: description || `${title} by ${author}.`
    };

    books.push(newBook);
    writeJson(FILES.books, books);
    const createdNotifications = notifyNewBookAdded(newBook);

    return res.status(201).json({
      success: true,
      message: `"${newBook.title}" added to catalog.`,
      data: newBook,
      notificationsCreated: createdNotifications.length
    });
  } catch (err) {
    console.error('Create book error:', err);
    return res.status(500).json({ success: false, message: 'Failed to add new book.' });
  }
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  getTopRatedBooks,
  getMostPopularBooks
};
