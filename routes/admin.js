const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const Blog = require('../models/Blog');
const BlogCategory = require('../models/BlogCategory');
const Project = require('../models/Project');
const Message = require('../models/Message');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Dashboard statistics
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get basic counts
    const [
      totalUsers,
      totalBlogs,
      totalProjects,
      totalMessages,
      totalComments,
      totalNotifications
    ] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
      Project.countDocuments(),
      Message.countDocuments(),
      Comment.countDocuments(),
      Notification.countDocuments()
    ]);

    // Get recent activity
    const recentBlogs = await Blog.find()
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentMessages = await Message.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const recentComments = await Comment.find()
      .populate('author', 'name')
      .populate('targetId', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get status counts
    const blogStatusCounts = await Blog.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const messageStatusCounts = await Message.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const commentStatusCounts = await Comment.aggregate([
      { $group: { _id: '$isApproved', count: { $sum: 1 } } }
    ]);

    // Get monthly stats for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyBlogs = await Blog.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthlyMessages = await Message.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalBlogs,
          totalProjects,
          totalMessages,
          totalComments,
          totalNotifications
        },
        recentActivity: {
          blogs: recentBlogs,
          messages: recentMessages,
          comments: recentComments
        },
        statusCounts: {
          blogs: blogStatusCounts,
          messages: messageStatusCounts,
          comments: commentStatusCounts
        },
        monthlyStats: {
          blogs: monthlyBlogs,
          messages: monthlyMessages
        }
      }
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
});

// User management
router.get('/users', authenticateToken, requireAdmin, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('role').optional().isIn(['user', 'admin', 'moderator']).withMessage('Invalid role'),
  query('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { page = 1, limit = 20, role, isActive } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          hasNext: skip + users.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
});

// Update user role
router.put('/users/:id/role', authenticateToken, requireAdmin, [
  body('role').isIn(['user', 'admin', 'moderator']).withMessage('Invalid role'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { role } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: { user }
    });

  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user role'
    });
  }
});

// Toggle user active status
router.put('/users/:id/toggle-active', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user }
    });

  } catch (error) {
    console.error('Toggle user active status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle user status'
    });
  }
});

// Blog category management
router.get('/blog-categories', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const categories = await BlogCategory.find().sort({ sortOrder: 1, name: 1 });

    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    console.error('Get blog categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blog categories'
    });
  }
});

// Create blog category
router.post('/blog-categories', authenticateToken, requireAdmin, [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('description').optional().isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters'),
  body('color').optional().matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).withMessage('Invalid color format'),
  body('icon').optional().isString().withMessage('Icon must be a string'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const category = new BlogCategory(req.body);
    await category.save();

    res.status(201).json({
      success: true,
      message: 'Blog category created successfully',
      data: { category }
    });

  } catch (error) {
    console.error('Create blog category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create blog category'
    });
  }
});

// Update blog category
router.put('/blog-categories/:id', authenticateToken, requireAdmin, [
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('description').optional().isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters'),
  body('color').optional().matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).withMessage('Invalid color format'),
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updates = req.body;

    const category = await BlogCategory.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Blog category not found'
      });
    }

    res.json({
      success: true,
      message: 'Blog category updated successfully',
      data: { category }
    });

  } catch (error) {
    console.error('Update blog category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update blog category'
    });
  }
});

// Delete blog category
router.delete('/blog-categories/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category has blogs
    const blogsCount = await Blog.countDocuments({ category: id });
    if (blogsCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with existing blogs'
      });
    }

    const category = await BlogCategory.findByIdAndDelete(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Blog category not found'
      });
    }

    res.json({
      success: true,
      message: 'Blog category deleted successfully'
    });

  } catch (error) {
    console.error('Delete blog category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete blog category'
    });
  }
});

// System settings
router.get('/settings', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // This would typically come from a settings collection
    // For now, we'll return environment-based settings
    const settings = {
      siteName: process.env.SITE_NAME || 'Alomari Portfolio',
      siteDescription: process.env.SITE_DESCRIPTION || 'Professional Portfolio Website',
      adminEmail: process.env.ADMIN_EMAIL,
      maxFileSize: process.env.MAX_FILE_SIZE || '10MB',
      allowedFileTypes: process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,gif,pdf,doc,docx',
      emailNotifications: process.env.EMAIL_NOTIFICATIONS === 'true',
      maintenanceMode: process.env.MAINTENANCE_MODE === 'true'
    };

    res.json({
      success: true,
      data: { settings }
    });

  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings'
    });
  }
});

// Update system settings
router.put('/settings', authenticateToken, requireAdmin, [
  body('siteName').optional().isLength({ min: 2, max: 100 }).withMessage('Site name must be 2-100 characters'),
  body('siteDescription').optional().isLength({ max: 500 }).withMessage('Site description cannot exceed 500 characters'),
  body('emailNotifications').optional().isBoolean().withMessage('emailNotifications must be boolean'),
  body('maintenanceMode').optional().isBoolean().withMessage('maintenanceMode must be boolean'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // In a real application, you would save these to a database
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'Settings updated successfully'
    });

  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update settings'
    });
  }
});

// Clean up old data
router.post('/cleanup', authenticateToken, requireAdmin, [
  body('cleanupType').isIn(['notifications', 'logs', 'temp-files', 'all']).withMessage('Invalid cleanup type'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { cleanupType } = req.body;
    let cleanedCount = 0;

    if (cleanupType === 'notifications' || cleanupType === 'all') {
      const result = await Notification.cleanExpired();
      cleanedCount += result.deletedCount;
    }

    if (cleanupType === 'logs' || cleanupType === 'all') {
      // Clean up old logs (implement based on your logging system)
      // This is a placeholder
    }

    res.json({
      success: true,
      message: 'Cleanup completed successfully',
      data: { cleanedCount }
    });

  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({
      success: false,
      message: 'Cleanup failed'
    });
  }
});

module.exports = router;