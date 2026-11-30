const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/settingController');

router.get('/', asyncHandler(ctrl.getAll));

router.put('/', auth, [
  body('key').trim().notEmpty().withMessage('Setting key is required'),
  body('value').notEmpty().withMessage('Setting value is required'),
  validate,
], asyncHandler(ctrl.update));

router.delete('/:key', auth, asyncHandler(ctrl.remove));

module.exports = router;
