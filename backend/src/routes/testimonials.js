const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const testimonialController = require('../controllers/testimonialController');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');

// Public write endpoint: spam-prone, so validate + limit like the contact form.
const reviewLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many reviews submitted, please try again later' },
});

// Public routes
router.post('/', reviewLimiter, [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('content').trim().isLength({ min: 10, max: 1000 }).withMessage('Review must be 10-1000 characters'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('position').optional().trim().isLength({ max: 200 }),
  validate,
], asyncHandler(testimonialController.createPublic));
router.get('/', testimonialController.listPublic);

// Admin routes
router.use(auth);
router.get('/admin', testimonialController.listAdmin);
router.put('/:id/status', testimonialController.updateStatus);
router.put('/:id', testimonialController.update);
router.delete('/:id', testimonialController.delete);

module.exports = router;
