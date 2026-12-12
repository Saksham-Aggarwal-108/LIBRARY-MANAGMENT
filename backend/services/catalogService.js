const { FILES } = require('../config/config');
const { readJson } = require('../models/jsonStore');
const { calculateRatingSummary } = require('./reviewService');

function getBooksWithAvailability() {
  const books = readJson(FILES.books, []);
  const borrowings = readJson(FILES.borrowings, []);
  const reviews = readJson(FILES.reviews, []);

  const currentlyBorrowedBookIds = new Set(
    borrowings
      .filter((b) => b.status === 'Issued' && !b.returnDate)
      .map((b) => b.bookId)
  );

  const borrowStatsByBook = new Map();
  for (const record of borrowings) {
    if (!borrowStatsByBook.has(record.bookId)) {
      borrowStatsByBook.set(record.bookId, { total: 0, borrowers: new Set() });
    }
    const entry = borrowStatsByBook.get(record.bookId);
    entry.total += 1;
    if (record.userId) {
      entry.borrowers.add(record.userId);
    }
  }

  return books.map((book) => {
    const isBorrowed = currentlyBorrowedBookIds.has(book.id);
    const summary = calculateRatingSummary(book.id, reviews);
    const popularity = borrowStatsByBook.get(book.id);

    return {
      ...book,
      legacyRating: book.rating ?? null,
      averageRating: summary.averageRating,
      reviewCount: summary.reviewCount,
      ratingDistribution: summary.distribution,
      borrowCount: popularity ? popularity.total : 0,
      distinctBorrowerCount: popularity ? popularity.borrowers.size : 0,
      availability: !isBorrowed && book.availability !== false
    };
  });
}

module.exports = {
  getBooksWithAvailability
};
