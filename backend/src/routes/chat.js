const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { auth } = require('../middleware/auth');

// Public route for widget
router.post('/send', chatController.sendMessage);

// Admin routes
router.use(auth);
router.get('/admin/sessions', chatController.getSessions);
router.get('/admin/sessions/:id', chatController.getSessionMessages);

module.exports = router;
