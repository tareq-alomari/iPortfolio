const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { protect } = require('../middleware/auth'); // actually it's auth not protect, let me check

// Public routes
router.get('/', categoryController.list);

// Admin routes
// Since I noticed earlier the export is { auth } in middleware/auth.js:
const { auth } = require('../middleware/auth');
router.use(auth);

router.post('/', categoryController.create);
router.put('/:id', categoryController.update);
router.delete('/:id', categoryController.remove);

module.exports = router;
