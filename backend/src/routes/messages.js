const router = require('express').Router();
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/messageController');

// Stricter than the global limiter: the public contact form is spam-prone.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many messages sent, please try again later' },
});

// Public — limits mirror the frontend form (contact/page.tsx) so UI and API agree.
router.post('/', contactLimiter, [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('email').isEmail().normalizeEmail().isLength({ max: 254 }).withMessage('Valid email is required'),
  body('subject').optional().trim().isLength({ max: 200 }).withMessage('Subject must be at most 200 characters'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters'),
  validate,
], asyncHandler(ctrl.create));

// Protected
router.get('/', auth, asyncHandler(ctrl.getAll));
router.get('/export/csv', auth, asyncHandler(ctrl.exportCsv));
router.get('/unread/count', auth, asyncHandler(ctrl.getUnreadCount));
router.put('/:id/read', auth, asyncHandler(ctrl.markAsRead));
router.put('/:id/replied', auth, asyncHandler(ctrl.markReplied));
router.delete('/:id', auth, asyncHandler(ctrl.remove));

module.exports = router;
