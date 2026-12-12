const express = require('express');
const communityController = require('../controllers/communityController');

const router = express.Router();

router.post('/contact', communityController.submitContact);
router.post('/newsletter', communityController.subscribeNewsletter);

module.exports = router;
