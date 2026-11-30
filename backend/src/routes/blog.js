const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/asyncHandler');
const { auth, authOptional } = require('../middleware/auth');
const ctrl = require('../controllers/blogController');

// Public (authOptional lets admins see drafts; anonymous sees published only)
router.get('/', authOptional, asyncHandler(ctrl.getAll));
router.get('/:slug', authOptional, asyncHandler(ctrl.getBySlug));

// Protected
router.post('/', auth, [
  body('title_en').trim().notEmpty().withMessage('English title is required'),
  body('title_ar').trim().notEmpty().withMessage('Arabic title is required'),
  body('slug').trim().notEmpty().matches(/^[a-z0-9-]+$/).withMessage('Slug must be lowercase alphanumeric with hyphens'),
  body('tags').optional().isArray(),
  validate,
], asyncHandler(ctrl.create));

router.put('/:id', auth, asyncHandler(ctrl.update));
router.delete('/:id', auth, asyncHandler(ctrl.remove));

module.exports = router;
