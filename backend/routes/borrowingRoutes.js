const express = require('express');
const borrowingController = require('../controllers/borrowingController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/borrowings/:id/return', authenticateToken, borrowingController.returnBook);
router.post('/reservations/:id/cancel', authenticateToken, borrowingController.cancelReservation);
router.get('/dashboard', authenticateToken, borrowingController.getDashboard);

module.exports = router;
