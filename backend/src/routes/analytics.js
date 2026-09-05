const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const ctrl = require('../controllers/analyticsController');
const { asyncHandler } = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');

// Generous per-IP budget: SPAs fire one hit per navigation; bots get 429s.
const trackLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'Too many requests, please try again later' },
});

// Public hit collector
router.post('/track', trackLimiter, asyncHandler(ctrl.track));

// Admin reports
router.get('/summary', auth, asyncHandler(ctrl.summary));

module.exports = router;
