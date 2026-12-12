const reviewService = require('../services/reviewService');

function getBookReviews(req, res) {
  try {
    const { bookId, book } = reviewService.getBookByValidId(req.params.bookId);
    if (!bookId || !book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const allowedSorts = new Set(['recent', 'highest', 'lowest']);
    const sort = allowedSorts.has(req.query.sort) ? req.query.sort : 'recent';
    const { reviews, summary } = reviewService.getReviewsForBook(bookId, sort);

    return res.json({
      success: true,
      bookId,
      sort,
      summary,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    console.error('Get reviews error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve book reviews.' });
  }
}

function getBookRatingSummary(req, res) {
  try {
    const { bookId, book } = reviewService.getBookByValidId(req.params.bookId);
    if (!bookId || !book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const summary = reviewService.calculateRatingSummary(bookId);
    return res.json({
      success: true,
      data: {
        ...summary,
        legacyRating: book.rating ?? null
      }
    });
  } catch (err) {
    console.error('Get rating summary error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve rating summary.' });
  }
}

function createReview(req, res) {
  try {
    const { bookId, book } = reviewService.getBookByValidId(req.params.bookId);
    if (!bookId || !book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const result = reviewService.createReview(bookId, req.user, req.body);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      review: result.review,
      summary: result.summary
    });
  } catch (err) {
    console.error('Create review error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit review.' });
  }
}

function updateReview(req, res) {
  try {
    const { bookId, book } = reviewService.getBookByValidId(req.params.bookId);
    if (!bookId || !book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const result = reviewService.updateReview(bookId, req.params.reviewId, req.user, req.body);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }

    return res.json({
      success: true,
      message: 'Review updated successfully!',
      review: result.review,
      summary: result.summary
    });
  } catch (err) {
    console.error('Update review error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update review.' });
  }
}

function deleteReview(req, res) {
  try {
    const { bookId, book } = reviewService.getBookByValidId(req.params.bookId);
    if (!bookId || !book) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const result = reviewService.deleteReview(bookId, req.params.reviewId, req.user);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }

    return res.json({
      success: true,
      message: 'Review deleted successfully.',
      summary: result.summary
    });
  } catch (err) {
    console.error('Delete review error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete review.' });
  }
}

module.exports = {
  getBookReviews,
  getBookRatingSummary,
  createReview,
  updateReview,
  deleteReview
};
