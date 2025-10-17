const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Blog = require('../models/Blog');
const BlogCategory = require('../models/BlogCategory');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { uploadImage } = require('../utils/cloudinaryService');

const router = express.Router();

// Get all published blogs with pagination and filters
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isMongoId().withMessage('Invalid category ID'),
  query('tag').optional().isString().withMessage('Tag must be a string'),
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
      limit = 10,
      category,
      tag,
      search,
      sort = 'newest'
    } = req.query;

    // Build filter object
    const filter = {
      status: 'published',
      publishedAt: { $lte: new Date() }
    };

    if (category) {
      filter.category = category;
    }

    if (tag) {
      filter.tags = { $in: [new RegExp(tag, 'i')] };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'newest':
        sortObj = { publishedAt: -1 };
        break;
      case 'oldest':
        sortObj = { publishedAt: 1 };
        break;
      case 'popular':
        sortObj = { views: -1, publishedAt: -1 };
        break;
      case 'featured':
        sortObj = { isFeatured: -1, publishedAt: -1 };
        break;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const blogs = await Blog.find(filter)
      .populate('author', 'name avatar')
      .populate('category', 'name slug color icon')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Blog.countDocuments(filter);

    res.json({
      success: true,
      data: {
        blogs,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          hasNext: skip + blogs.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blogs'
    });
  }
});

// Get featured blogs
router.get('/featured', optionalAuth, async (req, res) => {
  try {
    const blogs = await Blog.getFeatured()
      .populate('author', 'name avatar')
      .populate('category', 'name slug color icon')
      .limit(6);

    res.json({
      success: true,
      data: { blogs }
    });

  } catch (error) {
    console.error('Get featured blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured blogs'
    });
  }
});

// Get blog by slug
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const { slug } = req.params;

    const blog = await Blog.findOne({ slug, status: 'published' })
      .populate('author', 'name avatar socialLinks')
      .populate('category', 'name slug color icon')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'name avatar'
        }
      });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Increment views
    await blog.incrementViews();

    // Get related blogs
    const relatedBlogs = await Blog.find({
      category: blog.category._id,
      _id: { $ne: blog._id },
      status: 'published'
    })
    .populate('author', 'name avatar')
    .populate('category', 'name slug color icon')
    .limit(3)
    .sort({ publishedAt: -1 });

    res.json({
      success: true,
      data: {
        blog,
        relatedBlogs
      }
    });

  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blog'
    });
  }
});

// Like/Unlike blog
router.post('/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    await blog.toggleLike(userId);

    // Create notification for blog author
    if (blog.author.toString() !== userId.toString()) {
      await Notification.createNotification({
        recipient: blog.author,
        type: 'like',
        title: 'New Like on Your Blog',
        message: `${req.user.name} liked your blog "${blog.title}"`,
        data: { blogId: blog._id, blogTitle: blog.title },
        actionUrl: `/blog/${blog.slug}`,
        actionText: 'View Blog'
      });
    }

    res.json({
      success: true,
      message: 'Blog like status updated',
      data: {
        isLiked: blog.likes.includes(userId),
        likesCount: blog.likesCount
      }
    });

  } catch (error) {
    console.error('Like blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update like status'
    });
  }
});

// Share blog
router.post('/:id/share', async (req, res) => {
  try {
    const { id } = req.params;
    const { platform } = req.body;

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Increment share count
    blog.shares += 1;
    await blog.save();

    res.json({
      success: true,
      message: 'Blog shared successfully',
      data: {
        sharesCount: blog.shares
      }
    });

  } catch (error) {
    console.error('Share blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to share blog'
    });
  }
});

// Get blog categories
router.get('/categories/all', async (req, res) => {
  try {
    const categories = await BlogCategory.getActive();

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
// Create blog (Admin only)
router.post('/', authenticateToken, requireAdmin, [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('content').isLength({ min: 100 }).withMessage('Content must be at least 100 characters'),
  body('excerpt').optional().isLength({ max: 500 }).withMessage('Excerpt cannot exceed 500 characters'),
  body('category').isMongoId().withMessage('Valid category is required'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be boolean'),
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

    const blogData = {
      ...req.body,
      author: req.user._id
    };

    if (blogData.status === 'published') {
      blogData.publishedAt = new Date();
    }

    const blog = new Blog(blogData);
    await blog.save();

    // Update category blogs count
    await BlogCategory.findByIdAndUpdate(blogData.category, {
      $inc: { blogsCount: 1 }
    });

    await blog.populate('author', 'name avatar');
    await blog.populate('category', 'name slug color icon');

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: { blog }
    });

  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create blog'
    });
  }
});

// Update blog (Admin only)
router.put('/:id', authenticateToken, requireAdmin, [
  body('title').optional().trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('content').optional().isLength({ min: 100 }).withMessage('Content must be at least 100 characters'),
  body('excerpt').optional().isLength({ max: 500 }).withMessage('Excerpt cannot exceed 500 characters'),
  body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),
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

    if (updates.status === 'published' && !updates.publishedAt) {
      updates.publishedAt = new Date();
    }

    const blog = await Blog.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    await blog.populate('author', 'name avatar');
    await blog.populate('category', 'name slug color icon');

    res.json({
      success: true,
      message: 'Blog updated successfully',
      data: { blog }
    });

  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update blog'
    });
  }
});

// Delete blog (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Update category blogs count
    await BlogCategory.findByIdAndUpdate(blog.category, {
      $inc: { blogsCount: -1 }
    });

    res.json({
      success: true,
      message: 'Blog deleted successfully'
    });

  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete blog'
    });
  }
});

// Upload blog image (Admin only)
router.post('/upload-image', authenticateToken, requireAdmin, async (req, res) => {
  try {
    if (!req.files || !req.files.image) {
      return res.status(400).json({
        success: false,
        message: 'Image file is required'
      });
    }

    const result = await uploadImage(req.files.image, 'blog-images');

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