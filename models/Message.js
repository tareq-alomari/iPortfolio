const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [200, 'Subject cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['general', 'project', 'collaboration', 'support', 'other'],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['new', 'read', 'replied', 'closed'],
    default: 'new'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  readBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  replies: [{
    content: {
      type: String,
      required: true,
      trim: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    isInternal: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  ipAddress: String,
  userAgent: String,
  source: {
    type: String,
    enum: ['website', 'email', 'api', 'admin'],
    default: 'website'
  }
}, {
  timestamps: true
});

// Indexes
messageSchema.index({ status: 1, createdAt: -1 });
messageSchema.index({ isRead: 1, createdAt: -1 });
messageSchema.index({ assignedTo: 1, status: 1 });
messageSchema.index({ email: 1 });
messageSchema.index({ type: 1, priority: 1 });

// Virtual for reply count
messageSchema.virtual('replyCount').get(function() {
  return this.replies.length;
});

// Static method to get unread messages
messageSchema.statics.getUnread = function() {
  return this.find({ isRead: false }).sort({ createdAt: -1 });
};

// Static method to get messages by status
messageSchema.statics.getByStatus = function(status) {
  return this.find({ status }).sort({ createdAt: -1 });
};

// Instance method to mark as read
messageSchema.methods.markAsRead = function(userId) {
  this.isRead = true;
  this.readAt = new Date();
  this.readBy = userId;
  this.status = 'read';
  return this.save();
};

// Instance method to add reply
messageSchema.methods.addReply = function(replyData) {
  this.replies.push({
    ...replyData,
    createdAt: new Date()
  });
  this.status = 'replied';
  return this.save();
};

// Instance method to assign to user
messageSchema.methods.assignTo = function(userId) {
  this.assignedTo = userId;
  return this.save();
};

// Instance method to close message
messageSchema.methods.close = function() {
  this.status = 'closed';
  return this.save();
};

module.exports = mongoose.model('Message', messageSchema);