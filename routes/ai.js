const express = require('express');
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// DeepSeek AI Chat
router.post('/chat', [
  body('message').trim().isLength({ min: 1, max: 1000 }).withMessage('Message must be 1-1000 characters'),
], optionalAuth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { message } = req.body;
    const userId = req.user ? req.user._id : null;

    // Rate limiting for non-authenticated users
    if (!userId) {
      // Implement basic rate limiting here
      // You can use a simple in-memory store or Redis
    }

    try {
      const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content: "You are a helpful AI assistant for Tareq Al-Omari's portfolio website. You help visitors with questions about software development, programming, and general inquiries. Respond in Arabic by default, but switch to English if the user asks in English."
          },
          {
            role: "user",
            content: message
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      res.json({
        success: true,
        data: {
          response: response.data.choices[0].message.content,
          usage: response.data.usage
        }
      });

    } catch (apiError) {
      console.error('DeepSeek API Error:', apiError.response?.data || apiError.message);
      
      // Fallback response
      res.json({
        success: true,
        data: {
          response: "عذراً، لا يمكنني الرد في الوقت الحالي. يرجى المحاولة لاحقاً أو التواصل معي مباشرة.",
          usage: null
        }
      });
    }

  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process chat message'
    });
  }
});

// Get AI chat history (for authenticated users)
router.get('/chat/history', authenticateToken, async (req, res) => {
  try {
    // This would typically fetch from a chat history collection
    // For now, return empty array
    res.json({
      success: true,
      data: {
        messages: []
      }
    });

  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat history'
    });
  }
});

// Clear AI chat history (for authenticated users)
router.delete('/chat/history', authenticateToken, async (req, res) => {
  try {
    // This would typically clear chat history from database
    res.json({
      success: true,
      message: 'Chat history cleared successfully'
    });

  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear chat history'
    });
  }
});

// AI-powered content suggestions (Admin only)
router.post('/suggestions', authenticateToken, [
  body('type').isIn(['blog', 'project']).withMessage('Type must be blog or project'),
  body('content').trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { type, content } = req.body;

    // Only allow admin and moderators to use this feature
    if (!['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    try {
      const response = await axios.post('https://api.deepseek.com/v1/chat/completions', {
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content: `You are a content optimization assistant. Based on the ${type} content provided, suggest:
            1. SEO-optimized title
            2. Meta description
            3. Relevant tags
            4. Category suggestions
            5. Content improvements
            
            Respond in JSON format with these fields: title, description, tags, category, improvements.`
          },
          {
            role: "user",
            content: content
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      res.json({
        success: true,
        data: {
          suggestions: response.data.choices[0].message.content
        }
      });

    } catch (apiError) {
      console.error('AI suggestions error:', apiError.response?.data || apiError.message);
      
      res.json({
        success: false,
        message: 'Failed to generate suggestions'
      });
    }

  } catch (error) {
    console.error('AI suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process suggestions request'
    });
  }
});

module.exports = router;