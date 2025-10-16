const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { uploadImage } = require('../utils/cloudinaryService');

const router = express.Router();

// Get all public projects with pagination and filters
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isIn(['web', 'mobile', 'desktop', 'ai', 'simulation', 'other']).withMessage('Invalid category'),
  query('technology').optional().isString().withMessage('Technology must be a string'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('sort').optional().isIn(['newest', 'oldest', 'popular', 'featured']).withMessage('Invalid sort option'),
], optionalAuth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 12,
      category,
      technology,
      search,
      sort = 'newest'
    } = req.query;

    // Build filter object
    const filter = {
      isPublic: true,
      status: 'completed'
    };

    if (category) {
      filter.category = category;
    }

    if (technology) {
      filter.technologies = { $in: [new RegExp(technology, 'i')] };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'newest':
        sortObj = { createdAt: -1 };
        break;
      case 'oldest':
        sortObj = { createdAt: 1 };
        break;
      case 'popular':
        sortObj = { views: -1, createdAt: -1 };
        break;
      case 'featured':
        sortObj = { isFeatured: -1, createdAt: -1 };
        break;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const projects = await Project.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Project.countDocuments(filter);

    res.json({
      success: true,
      data: {
        projects,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          hasNext: skip + projects.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch projects'
    });
  }
});

// Get featured projects
router.get('/featured', optionalAuth, async (req, res) => {
  try {
    const projects = await Project.getFeatured().limit(6);

    res.json({
      success: true,
      data: { projects }
    });

  } catch (error) {
    console.error('Get featured projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured projects'
    });
  }
});

// Get project by slug
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const { slug } = req.params;

    const project = await Project.findOne({ 
      slug, 
      isPublic: true,
      status: 'completed'
    }).populate({
      path: 'comments',
      populate: {
        path: 'author',
        select: 'name avatar'
      }
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Increment views
    await project.incrementViews();

    // Get related projects
    const relatedProjects = await Project.find({
      category: project.category,
      _id: { $ne: project._id },
      isPublic: true,
      status: 'completed'
    })
    .limit(3)
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        project,
        relatedProjects
      }
    });

  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project'
    });
  }
});

// Like/Unlike project
router.post('/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    await project.toggleLike(userId);

    res.json({
      success: true,
      message: 'Project like status updated',
      data: {
        isLiked: project.likes.includes(userId),
        likesCount: project.likesCount
      }
    });

  } catch (error) {
    console.error('Like project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update like status'
    });
  }
});

// Share project
router.post('/:id/share', async (req, res) => {
  try {
    const { id } = req.params;
    const { platform } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Increment share count
    project.shares += 1;
    await project.save();

    res.json({
      success: true,
      message: 'Project shared successfully',
      data: {
        sharesCount: project.shares
      }
    });

  } catch (error) {
    console.error('Share project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to share project'
    });
  }
});

// Get project categories
router.get('/categories/all', async (req, res) => {
  try {
    const categories = [
      { value: 'web', label: 'Web Development', icon: 'fas fa-globe' },
      { value: 'mobile', label: 'Mobile Apps', icon: 'fas fa-mobile-alt' },
      { value: 'desktop', label: 'Desktop Apps', icon: 'fas fa-desktop' },
      { value: 'ai', label: 'Artificial Intelligence', icon: 'fas fa-brain' },
      { value: 'simulation', label: 'Simulation & Networks', icon: 'fas fa-network-wired' },
      { value: 'other', label: 'Other', icon: 'fas fa-folder' }
    ];

    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories'
    });
  }
});

// Admin routes
// Create project (Admin only)
router.post('/', authenticateToken, requireAdmin, [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').isLength({ min: 50 }).withMessage('Description must be at least 50 characters'),
  body('shortDescription').optional().isLength({ max: 300 }).withMessage('Short description cannot exceed 300 characters'),
  body('category').isIn(['web', 'mobile', 'desktop', 'ai', 'simulation', 'other']).withMessage('Valid category is required'),
  body('technologies').optional().isArray().withMessage('Technologies must be an array'),
  body('status').optional().isIn(['planning', 'in-progress', 'completed', 'on-hold', 'cancelled']).withMessage('Invalid status'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be boolean'),
  body('isPublic').optional().isBoolean().withMessage('isPublic must be boolean'),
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

    const project = new Project(req.body);
    await project.save();

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project }
    });

  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project'
    });
  }
});

// Update project (Admin only)
router.put('/:id', authenticateToken, requireAdmin, [
  body('title').optional().trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').optional().isLength({ min: 50 }).withMessage('Description must be at least 50 characters'),
  body('status').optional().isIn(['planning', 'in-progress', 'completed', 'on-hold', 'cancelled']).withMessage('Invalid status'),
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

    const project = await Project.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: { project }
    });

  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project'
    });
  }
});

// Delete project (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });

  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project'
    });
  }
});

// Upload project image (Admin only)
router.post('/upload-image', authenticateToken, requireAdmin, async (req, res) => {
  try {
    if (!req.files || !req.files.image) {
      return res.status(400).json({
        success: false,
        message: 'Image file is required'
      });
    }

    const result = await uploadImage(req.files.image, 'project-images');

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id
      }
    });

  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image'
    });
  }
});

module.exports = router;