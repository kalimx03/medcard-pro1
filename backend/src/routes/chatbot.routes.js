const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');

router.post('/chat', chatbotController.chatWithAI);
router.get('/quick-actions', chatbotController.getQuickActions);

module.exports = router;
