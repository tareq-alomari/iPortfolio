const express = require('express');
const router = express.Router();
const testimonialController = require('../controllers/testimonialController');
const { auth } = require('../middleware/auth');

// Public routes
router.post('/', testimonialController.createPublic);
router.get('/', testimonialController.listPublic);

// Admin routes
router.use(auth);
router.get('/admin', testimonialController.listAdmin);
router.put('/:id/status', testimonialController.updateStatus);
router.put('/:id', testimonialController.update);
router.delete('/:id', testimonialController.delete);

module.exports = router;
