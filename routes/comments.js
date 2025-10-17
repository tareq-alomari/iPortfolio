const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Comment = require('../models/Comment');
const Blog = require('../models/Blog');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const { authenticateToken, requireModerator, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get comments for a target (blog or project)
router.get('/:targetType/:targetId', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('includeReplies').optional().isBoolean().withMessage('includeReplies must be boolean'),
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

    const { targetType, targetId } = req.params;
    const { page = 1, limit = 10, includeReplies = true } = req.query;

    // Verify target exists
    let TargetModel;
    if (targetType === 'blog') {
      TargetModel = Blog;
    } else if (targetType === 'project') {
      TargetModel = Project;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid target type'
      });
    }

    const target = await TargetModel.findById(targetId);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: `${targetType} not found`
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const comments = await Comment.find({
      targetType,
      targetId,
      isApproved: true,
      parentComment: includeReplies ? { $exists: true } : null
    })
    .populate('author', 'name avatar')
    .populate({
      path: 'replies',
      populate: {
        path: 'author',
        select: 'name avatar'
      }
    })
    .sort({ isPinned: -1, createdAt: 1 })
    .skip(skip)
    .limit(parseInt(limit));

    const total = await Comment.countDocuments({
      targetType,
      targetId,
      isApproved: true,
      parentComment: includeReplies ? { $exists: true } : null
    });

    res.json({
      success: true,
      data: {
        comments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          hasNext: skip + comments.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch comments'
    });
  }
});

// Create comment
router.post('/', authenticateToken, [
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Comment must be 1-1000 characters'),
  body('targetType').isIn(['blog', 'project']).withMessage('Target type must be blog or project'),
  body('targetId').isMongoId().withMessage('Valid target ID is required'),
  body('parentComment').optional().isMongoId().withMessage('Parent comment ID must be valid'),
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

    const { content, targetType, targetId, parentComment } = req.body;
    const userId = req.user._id;

    // Verify target exists
    let TargetModel;
    if (targetType === 'blog') {
      TargetModel = Blog;
    } else if (targetType === 'project') {
      TargetModel = Project;
    }

    const target = await TargetModel.findById(targetId);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: `${targetType} not found`
      });
    }

    // Create comment
    const commentData = {
      content,
      author: userId,
      targetType,
      targetId,
      parentComment: parentComment || null,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    };

    const comment = new Comment(commentData);
    await comment.save();

    // If it's a reply, add to parent comment
    if (parentComment) {
      await Comment.findByIdAndUpdate(parentComment, {
        $push: { replies: comment._id }
      });
    }

    // Add comment to target
    await TargetModel.findByIdAndUpdate(targetId, {
      $push: { comments: comment._id }
    });

    // Create notification for target author (if different from commenter)
    if (target.author && target.author.toString() !== userId.toString()) {
      await Notification.createNotification({
        recipient: target.author,
        type: 'comment',
        title: 'New Comment',
        message: `${req.user.name} commented on your ${targetType}`,
        data: { 
          targetType, 
          targetId, 
          commentId: comment._id,
          targetTitle: target.title || target.name
        },
        actionUrl: `/${targetType}/${target.slug || targetId}`,
        actionText: `View ${targetType}`
      });
    }

    // Populate author data
    await comment.populate('author', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: { comment }
    });

  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create comment'
    });
  }
});

// Like/Unlike comment
router.post('/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    await comment.toggleLike(userId);

    res.json({
      success: true,
      message: 'Comment like status updated',
      data: {
        isLiked: comment.likes.includes(userId),
        likesCount: comment.likesCount
      }
    });

  } catch (error) {
    console.error('Like comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update like status'
    });
  }
});

// Update comment (author only)
router.put('/:id', authenticateToken, [
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Comment must be 1-1000 characters'),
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
    const { content } = req.body;
    const userId = req.user._id;

    const comment = await Comment.findOne({
      _id: id,
      author: userId
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found or you are not authorized to edit it'
      });
    }

    comment.content = content;
    comment.isEdited = true;
    comment.editedAt = new Date();
    await comment.save();

    await comment.populate('author', 'name avatar');

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: { comment }
    });

  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update comment'
    });
  }
});

// Delete comment (author or moderator)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is author or moderator/admin
    const isAuthor = comment.author.toString() === userId.toString();
    const isModerator = ['admin', 'moderator'].includes(userRole);

    if (!isAuthor && !isModerator) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this comment'
      });
    }

    // If it's a parent comment, also delete replies
    if (comment.replies && comment.replies.length > 0) {
      await Comment.deleteMany({ _id: { $in: comment.replies } });
    }

    // Remove from parent comment if it's a reply
    if (comment.parentComment) {
      await Comment.findByIdAndUpdate(comment.parentComment, {
        $pull: { replies: comment._id }
      });
    }

    // Remove from target
    let TargetModel;
    if (comment.targetType === 'blog') {
      TargetModel = Blog;
    } else if (comment.targetType === 'project') {
      TargetModel = Project;
    }

    await TargetModel.findByIdAndUpdate(comment.targetId, {
      $pull: { comments: comment._id }
    });

    await Comment.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });

  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete comment'
    });
  }
});

// Admin/Moderator routes
// Get all comments (with filters)
router.get('/admin/all', authenticateToken, requireModerator, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('status').optional().isIn(['approved', 'pending', 'rejected']).withMessage('Invalid status'),
  query('targetType').optional().isIn(['blog', 'project']).withMessage('Invalid target type'),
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

    const { page = 1, limit = 20, status, targetType } = req.query;

    const filter = {};
    if (status) {
      filter.isApproved = status === 'approved';
    }
    if (targetType) {
      filter.targetType = targetType;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const comments = await Comment.find(filter)
      .populate('author', 'name email avatar')
      .populate('targetId', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Comment.countDocuments(filter);

    res.json({
      success: true,
      data: {
        comments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          hasNext: skip + comments.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch comments'
    });
  }
});

// Approve/Reject comment
router.put('/:id/approve', authenticateToken, requireModerator, [
  body('isApproved').isBoolean().withMessage('isApproved must be boolean'),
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
    const { isApproved } = req.body;

    const comment = await Comment.findByIdAndUpdate(id, {
      isApproved
    }, { new: true });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    res.json({
      success: true,
      message: `Comment ${isApproved ? 'approved' : 'rejected'} successfully`,
      data: { comment }
    });

  } catch (error) {
    console.error('Approve comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update comment status'
    });
  }
});

// Pin/Unpin comment
router.put('/:id/pin', authenticateToken, requireModerator, [
  body('isPinned').isBoolean().withMessage('isPinned must be boolean'),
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
    const { isPinned } = req.body;

    const comment = await Comment.findByIdAndUpdate(id, {
      isPinned
    }, { new: true });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    res.json({
      success: true,
      message: `Comment ${isPinned ? 'pinned' : 'unpinned'} successfully`,
      data: { comment }
    });

  } catch (error) {
    console.error('Pin comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update comment pin status'
    });
  }
});

module.exports = router;