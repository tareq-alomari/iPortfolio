const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/asyncHandler');
const ctrl = require('../controllers/contactLogController');

router.get('/', auth, asyncHandler(ctrl.getAll));
router.delete('/', auth, asyncHandler(ctrl.clear));

module.exports = router;
