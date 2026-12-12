const express = require('express');
const chatbotController = require('../controllers/chatbotController');

const router = express.Router();

router.get('/health', chatbotController.healthCheck);
router.post('/chatbot/message', chatbotController.handleChatbotMessage);
router.post('/chatbot/clear', chatbotController.clearChatbotConversation);

module.exports = router;
