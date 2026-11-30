const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/skillController');

router.get('/', asyncHandler(ctrl.getAll));

router.post('/', auth, [
  body('name').trim().notEmpty().withMessage('Skill name is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('proficiency').optional().isInt({ min: 1, max: 5 }),
  validate,
], asyncHandler(ctrl.create));

router.put('/:id', auth, [
  body('name').optional().trim().notEmpty().withMessage('Skill name cannot be empty'),
  body('proficiency').optional().isInt({ min: 1, max: 5 }).withMessage('Proficiency must be 1-5'),
  validate,
], asyncHandler(ctrl.update));
router.delete('/:id', auth, asyncHandler(ctrl.remove));

module.exports = router;
