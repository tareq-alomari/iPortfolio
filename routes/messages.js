const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { authenticateToken, requireAdmin, requireModerator } = require('../middleware/auth');
const { sendEmail } = require('../utils/emailService');

const router = express.Router();

// Create message (from contact form)
router.post('/', [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('subject').trim().isLength({ min: 5, max: 200 }).withMessage('Subject must be 5-200 characters'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters'),
  body('type').optional().isIn(['general', 'project', 'collaboration', 'support', 'other']).withMessage('Invalid message type'),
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

    const messageData = {
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      source: 'website'
    };

    const message = new Message(messageData);
    await message.save();

    // Create notification for admin
    await Notification.createNotification({
      recipient: process.env.ADMIN_USER_ID, // You'll need to set this
      type: 'message',
      title: 'New Contact Message',
      message: `New message from ${message.name}: ${message.subject}`,
      data: { messageId: message._id, messageType: message.type },
      actionUrl: `/admin/messages/${message._id}`,
      actionText: 'View Message',
      priority: message.priority === 'urgent' ? 'urgent' : 'medium'
    });

    // Send auto-reply email
    try {
      await sendEmail({
        to: message.email,
        subject: 'Thank you for contacting us - Alomari Portfolio',
        template: 'contactAutoReply',
        data: {
          name: message.name,
          subject: message.subject
        }
      });
    } catch (emailError) {
      console.error('Auto-reply email failed:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully. We will get back to you soon!',
      data: { messageId: message._id }
    });

  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message'
    });
  }
});

// Get all messages (Admin/Moderator only)
router.get('/', authenticateToken, requireModerator, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('status').optional().isIn(['new', 'read', 'replied', 'closed']).withMessage('Invalid status'),
  query('type').optional().isIn(['general', 'project', 'collaboration', 'support', 'other']).withMessage('Invalid type'),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  query('assignedTo').optional().isMongoId().withMessage('Invalid assigned user ID'),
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

    const {
      page = 1,
      limit = 20,
      status,
      type,
      priority,
      assignedTo
    } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await Message.find(filter)
      .populate('assignedTo', 'name email')
      .populate('readBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Message.countDocuments(filter);

    res.json({
      success: true,
      data: {
        messages,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          hasNext: skip + messages.length < total,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages'
    });
  }
});

// Get unread messages count
router.get('/unread-count', authenticateToken, requireModerator, async (req, res) => {
  try {
    const count = await Message.countDocuments({ isRead: false });

    res.json({
      success: true,
      data: { unreadCount: count }
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch unread count'
    });
  }
});

// Get message by ID
router.get('/:id', authenticateToken, requireModerator, async (req, res) => {
  try {
    const { id } = req.params;

    const message = await Message.findById(id)
      .populate('assignedTo', 'name email')
      .populate('readBy', 'name email')
      .populate('replies.author', 'name email avatar');

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      data: { message }
    });

  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch message'
    });
  }
});

// Mark message as read
router.put('/:id/read', authenticateToken, requireModerator, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.markAsRead(userId);

    res.json({
      success: true,
      message: 'Message marked as read',
      data: { message }
    });

  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark message as read'
    });
  }
});

// Assign message to user
router.put('/:id/assign', authenticateToken, requireModerator, [
  body('assignedTo').isMongoId().withMessage('Valid user ID is required'),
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
    const { assignedTo } = req.body;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.assignTo(assignedTo);

    // Create notification for assigned user
    await Notification.createNotification({
      recipient: assignedTo,
      type: 'message',
      title: 'Message Assigned to You',
      message: `A message has been assigned to you: ${message.subject}`,
      data: { messageId: message._id },
      actionUrl: `/admin/messages/${message._id}`,
      actionText: 'View Message'
    });

    res.json({
      success: true,
      message: 'Message assigned successfully',
      data: { message }
    });

  } catch (error) {
    console.error('Assign message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign message'
    });
  }
});

// Add reply to message
router.post('/:id/reply', authenticateToken, requireModerator, [
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Reply must be 1-1000 characters'),
  body('isInternal').optional().isBoolean().withMessage('isInternal must be boolean'),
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
    const { content, isInternal = false } = req.body;
    const userId = req.user._id;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    const replyData = {
      content,
      author: userId,
      isInternal
    };

    await message.addReply(replyData);

    // If it's not an internal reply, send email to the original sender
    if (!isInternal) {
      try {
        await sendEmail({
          to: message.email,
          subject: `Re: ${message.subject}`,
          template: 'messageReply',
          data: {
            name: message.name,
            originalSubject: message.subject,
            replyContent: content,
            replyAuthor: req.user.name
          }
        });
      } catch (emailError) {
        console.error('Reply email failed:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Reply added successfully',
      data: { message }
    });

  } catch (error) {
    console.error('Add reply error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add reply'
    });
  }
});

// Close message
router.put('/:id/close', authenticateToken, requireModerator, async (req, res) => {
  try {
    const { id } = req.params;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.close();

    res.json({
      success: true,
      message: 'Message closed successfully',
      data: { message }
    });

  } catch (error) {
    console.error('Close message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to close message'
    });
  }
});

// Update message tags
router.put('/:id/tags', authenticateToken, requireModerator, [
  body('tags').isArray().withMessage('Tags must be an array'),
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
    const { tags } = req.body;

    const message = await Message.findByIdAndUpdate(
      id,
      { tags },
      { new: true, runValidators: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      message: 'Message tags updated successfully',
      data: { message }
    });

  } catch (error) {
    console.error('Update message tags error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update message tags'
    });
  }
});

// Delete message (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const message = await Message.findByIdAndDelete(id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete message'
    });
  }
});

// Get message statistics (Admin only)
router.get('/admin/statistics', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await Message.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          new: { $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] } },
          read: { $sum: { $cond: [{ $eq: ['$status', 'read'] }, 1, 0] } },
          replied: { $sum: { $cond: [{ $eq: ['$status', 'replied'] }, 1, 0] } },
          closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
          urgent: { $sum: { $cond: [{ $eq: ['$priority', 'urgent'] }, 1, 0] } }
        }
      }
    ]);

    const typeStats = await Message.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Message.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          total: 0,
          new: 0,
          read: 0,
          replied: 0,
          closed: 0,
          urgent: 0
        },
        byType: typeStats,
        byPriority: priorityStats
      }
    });

  } catch (error) {
    console.error('Get message statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch message statistics'
    });
  }
});

module.exports = router;