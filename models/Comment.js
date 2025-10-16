const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetType: {
    type: String,
    enum: ['blog', 'project'],
    required: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  likesCount: {
    type: Number,
    default: 0
  },
  isApproved: {
    type: Boolean,
    default: true
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date,
  isPinned: {
    type: Boolean,
    default: false
  },
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true
});

// Indexes
commentSchema.index({ targetType: 1, targetId: 1 });
commentSchema.index({ author: 1 });
commentSchema.index({ parentComment: 1 });
commentSchema.index({ isApproved: 1, createdAt: -1 });

// Update likes count
commentSchema.pre('save', function(next) {
  if (this.isModified('likes')) {
    this.likesCount = this.likes.length;
  }
  next();
});

// Virtual for like status
commentSchema.virtual('isLiked').get(function() {
  return this.likes && this.likes.length > 0;
});

// Instance method to toggle like
commentSchema.methods.toggleLike = function(userId) {
  const likeIndex = this.likes.indexOf(userId);
  
  if (likeIndex > -1) {
    this.likes.splice(likeIndex, 1);
  } else {
    this.likes.push(userId);
  }
  
  this.likesCount = this.likes.length;
  return this.save();
};

// Static method to get comments for a target
commentSchema.statics.getForTarget = function(targetType, targetId, includeReplies = true) {
  const query = {
    targetType,
    targetId,
    isApproved: true,
    parentComment: includeReplies ? { $exists: true } : null
  };
  
  if (!includeReplies) {
    query.parentComment = null;
  }
  
  return this.find(query)
    .populate('author', 'name email avatar')
    .populate('replies')
    .sort({ isPinned: -1, createdAt: 1 });
};

// Instance method to add reply
commentSchema.methods.addReply = function(replyData) {
  const reply = new this.constructor({
    ...replyData,
    targetType: this.targetType,
    targetId: this.targetId,
    parentComment: this._id
  });
  
  this.replies.push(reply._id);
  return reply.save().then(() => this.save());
};

module.exports = mongoose.model('Comment', commentSchema);