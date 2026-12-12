const { handleChatbotMessage, clearChatbotConversation } = require('../services/chatbotService');

function healthCheck(req, res) {
  return res.json({
    success: true,
    status: 'ok',
    service: 'booknest-api',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime())
  });
}

module.exports = {
  handleChatbotMessage,
  clearChatbotConversation,
  healthCheck
};
