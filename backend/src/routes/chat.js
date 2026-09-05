const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { auth } = require('../middleware/auth');

// Same anti-spam budget as the public contact form (writes to the inbox).
const leadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many requests, please try again later' },
});

// AI replies cost money (Groq) per call — cap unauthenticated usage.
const sendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Too many chat messages, please try again later' },
});

// Public routes for widget
router.post('/send', sendLimiter, chatController.sendMessage);
router.post('/lead', leadLimiter, chatController.submitLead);

// Admin routes
router.use(auth);
router.get('/admin/sessions', chatController.getSessions);
router.get('/admin/sessions/:id', chatController.getSessionMessages);

module.exports = router;
