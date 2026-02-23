const { chatWithAI, getQuickActions } = require('../services/aiService');

// AI Emergency Assistant
exports.chatWithAI = async (req, res) => {
  try {
    const { message, profileId, conversationHistory = [] } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const result = await chatWithAI(message, profileId, conversationHistory);

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error('Chatbot controller error:', error);
    res.status(500).json({ message: 'Failed to get AI response', error: error.message });
  }
};

// Get quick emergency actions
exports.getQuickActions = async (req, res) => {
  try {
    const result = getQuickActions();
    res.json(result);
  } catch (error) {
    console.error('Get quick actions error:', error);
    res.status(500).json({ message: 'Failed to get quick actions', error: error.message });
  }
};
