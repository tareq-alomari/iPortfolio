const router = require('express').Router();
const { asyncHandler } = require('../middleware/asyncHandler');
const ctrl = require('../controllers/resumeController');

router.get('/', asyncHandler(ctrl.getResume));

module.exports = router;
