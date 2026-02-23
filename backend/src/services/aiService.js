const OpenAI = require('openai');
const HealthProfile = require('../models/HealthProfile');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// AI Emergency Assistant
const chatWithAI = async (message, profileId, conversationHistory = []) => {
  try {
    // Get profile context if provided
    let profileContext = '';
    if (profileId) {
      const profile = await HealthProfile.findById(profileId);
      if (profile) {
        profileContext = `
Patient Information:
- Blood Group: ${profile.bloodGroup}
- Allergies: ${profile.allergies.join(', ') || 'None'}
- Chronic Conditions: ${profile.chronicConditions.join(', ') || 'None'}
- Current Medications: ${profile.currentMedications.map(m => m.name).join(', ') || 'None'}
`;
      }
    }

    // Build conversation messages
    const messages = [
      {
        role: 'system',
        content: `You are an AI emergency medical assistant. Your role is to provide clear, accurate first-aid guidance in emergency situations. Always prioritize calling professional medical services for serious conditions.

${profileContext}

Guidelines:
1. Be concise and clear
2. Prioritize safety
3. Always recommend calling emergency services for serious conditions
4. Provide step-by-step instructions
5. Never provide medical diagnoses - only first aid
6. Be calm and reassuring`
      },
      ...conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ];

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    const aiResponse = completion.choices[0].message.content;

    return {
      success: true,
      response: aiResponse,
      conversationHistory: [
        ...conversationHistory,
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse }
      ]
    };
  } catch (error) {
    console.error('Chatbot error:', error);
    return {
      success: false,
      message: 'Failed to get AI response',
      error: error.message
    };
  }
};

// Get quick emergency actions
const getQuickActions = () => {
  const quickActions = [
    {
      id: 'cpr',
      title: 'CPR Instructions',
      icon: '❤️',
      prompt: 'Provide step-by-step CPR instructions for an adult'
    },
    {
      id: 'choking',
      title: 'Choking',
      icon: '🫁',
      prompt: 'What should I do if someone is choking?'
    },
    {
      id: 'bleeding',
      title: 'Severe Bleeding',
      icon: '🩸',
      prompt: 'How to stop severe bleeding in an emergency?'
    },
    {
      id: 'seizure',
      title: 'Seizure',
      icon: '⚡',
      prompt: 'What to do when someone is having a seizure?'
    },
    {
      id: 'burn',
      title: 'Burns',
      icon: '🔥',
      prompt: 'How to treat a burn injury?'
    },
    {
      id: 'shock',
      title: 'Shock',
      icon: '😨',
      prompt: 'How to help someone in medical shock?'
    },
  ];

  return {
    success: true,
    quickActions,
  };
};

module.exports = {
  chatWithAI,
  getQuickActions,
};
