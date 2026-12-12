const express = require('express');
const bookController = require('../controllers/bookController');
const borrowingController = require('../controllers/borrowingController');
const reviewController = require('../controllers/reviewController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Specific static endpoints MUST come before parameterized /:id routes
router.get('/top-rated', bookController.getTopRatedBooks);
router.get('/most-popular', bookController.getMostPopularBooks);

router.get('/', bookController.getAllBooks);
router.post('/', authenticateToken, requireAdmin, bookController.createBook);

// Review & Rating Endpoints
router.get('/:bookId/reviews', reviewController.getBookReviews);
router.post('/:bookId/reviews', authenticateToken, reviewController.createReview);
router.put('/:bookId/reviews/:reviewId', authenticateToken, reviewController.updateReview);
router.delete('/:bookId/reviews/:reviewId', authenticateToken, reviewController.deleteReview);
router.get('/:bookId/rating-summary', reviewController.getBookRatingSummary);

// Borrowing, Reservation & Single Book Details
router.post('/:id/borrow', authenticateToken, borrowingController.borrowBook);
router.post('/:id/reserve', authenticateToken, borrowingController.reserveBook);
router.get('/:id', bookController.getBookById);

module.exports = router;
