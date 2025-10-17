const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/messageController');

// Public
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('subject').optional().trim(),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
  validate,
], asyncHandler(ctrl.create));

// Protected
router.get('/', auth, asyncHandler(ctrl.getAll));
router.get('/export/csv', auth, asyncHandler(ctrl.exportCsv));
router.get('/unread/count', auth, asyncHandler(ctrl.getUnreadCount));
router.put('/:id/read', auth, asyncHandler(ctrl.markAsRead));
router.delete('/:id', auth, asyncHandler(ctrl.remove));

module.exports = router;
