const mongoose = require('mongoose');
const slugify = require('slugify');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [50, 'Description must be at least 50 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [300, 'Short description cannot exceed 300 characters']
  },
  images: [{
    url: String,
    alt: String,
    isMain: {
      type: Boolean,
      default: false
    }
  }],
  technologies: [{
    type: String,
    trim: true,
    maxlength: [30, 'Technology name cannot exceed 30 characters']
  }],
  category: {
    type: String,
    enum: ['web', 'mobile', 'desktop', 'ai', 'simulation', 'other'],
    required: [true, 'Category is required']
  },
  status: {
    type: String,
    enum: ['planning', 'in-progress', 'completed', 'on-hold', 'cancelled'],
    default: 'completed'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  startDate: Date,
  endDate: Date,
  client: {
    name: String,
    website: String,
    email: String
  },
  links: {
    live: String,
    github: String,
    demo: String,
    documentation: String
  },
  features: [{
    title: String,
    description: String
  }],
  challenges: [{
    title: String,
    description: String,
    solution: String
  }],
  results: {
    metrics: [{
      name: String,
      value: String,
      description: String
    }],
    achievements: [String],
    testimonials: [{
      text: String,
      author: String,
      position: String,
      company: String
    }]
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  likesCount: {
    type: Number,
    default: 0
  },
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  commentsCount: {
    type: Number,
    default: 0
  },
  shares: {
    type: Number,
    default: 0
  },
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  sortOrder: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
projectSchema.index({ slug: 1 });
projectSchema.index({ category: 1, status: 1 });
projectSchema.index({ isFeatured: 1, isPublic: 1 });
projectSchema.index({ status: 1, sortOrder: -1 });
projectSchema.index({ technologies: 1 });

// Create slug from title
projectSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, {
      lower: true,
      strict: true,
      remove: /[*+~.()'"!:@]/g
    });
  }
  next();
});

// Update likes count
projectSchema.pre('save', function(next) {
  if (this.isModified('likes')) {
    this.likesCount = this.likes.length;
  }
  next();
});

// Update comments count
projectSchema.pre('save', function(next) {
  if (this.isModified('comments')) {
    this.commentsCount = this.comments.length;
  }
  next();
});

// Virtual for like status
projectSchema.virtual('isLiked').get(function() {
  return this.likes && this.likes.length > 0;
});

// Virtual for main image
projectSchema.virtual('mainImage').get(function() {
  const mainImg = this.images.find(img => img.isMain);
  return mainImg ? mainImg.url : (this.images[0] ? this.images[0].url : null);
});

// Static method to get public projects
projectSchema.statics.getPublic = function() {
  return this.find({ 
    isPublic: true,
    status: 'completed'
  }).sort({ isFeatured: -1, sortOrder: -1, createdAt: -1 });
};

// Static method to get featured projects
projectSchema.statics.getFeatured = function() {
  return this.find({ 
    isPublic: true,
    isFeatured: true,
    status: 'completed'
  }).sort({ sortOrder: -1, createdAt: -1 });
};

// Instance method to increment views
projectSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Instance method to toggle like
projectSchema.methods.toggleLike = function(userId) {
  const likeIndex = this.likes.indexOf(userId);
  
  if (likeIndex > -1) {
    this.likes.splice(likeIndex, 1);
  } else {
    this.likes.push(userId);
  }
  
  this.likesCount = this.likes.length;
  return this.save();
};

module.exports = mongoose.model('Project', projectSchema);