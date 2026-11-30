const router = require('express').Router();
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/asyncHandler');
const { login, me, updatePassword } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts, try again after 15 minutes' },
});

router.post('/login', loginLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate,
], asyncHandler(login));

router.get('/me', auth, asyncHandler(me));

router.put('/password', auth, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 10, max: 128 }).withMessage('New password must be 10-128 characters'),
  validate,
], asyncHandler(updatePassword));

module.exports = router;
