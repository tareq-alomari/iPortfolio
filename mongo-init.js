// MongoDB initialization script
db = db.getSiblingDB('alomari_portfolio');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'password'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 50
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
        },
        password: {
          bsonType: 'string',
          minLength: 6
        },
        role: {
          bsonType: 'string',
          enum: ['user', 'admin', 'moderator']
        }
      }
    }
  }
});

db.createCollection('blogs', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['title', 'content', 'author', 'category'],
      properties: {
        title: {
          bsonType: 'string',
          minLength: 5,
          maxLength: 200
        },
        content: {
          bsonType: 'string',
          minLength: 100
        },
        status: {
          bsonType: 'string',
          enum: ['draft', 'published', 'archived']
        }
      }
    }
  }
});

db.createCollection('projects', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['title', 'description', 'category'],
      properties: {
        title: {
          bsonType: 'string',
          minLength: 5,
          maxLength: 200
        },
        description: {
          bsonType: 'string',
          minLength: 50
        },
        category: {
          bsonType: 'string',
          enum: ['web', 'mobile', 'desktop', 'ai', 'simulation', 'other']
        }
      }
    }
  }
});

db.createCollection('comments', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['content', 'author', 'targetType', 'targetId'],
      properties: {
        content: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 1000
        },
        targetType: {
          bsonType: 'string',
          enum: ['blog', 'project']
        }
      }
    }
  }
});

db.createCollection('messages', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'subject', 'message'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 100
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
        },
        subject: {
          bsonType: 'string',
          minLength: 5,
          maxLength: 200
        },
        message: {
          bsonType: 'string',
          minLength: 10,
          maxLength: 2000
        }
      }
    }
  }
});

db.createCollection('notifications', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['recipient', 'type', 'title', 'message'],
      properties: {
        type: {
          bsonType: 'string',
          enum: ['comment', 'like', 'share', 'message', 'blog_published', 'project_featured', 'system', 'admin', 'email']
        },
        priority: {
          bsonType: 'string',
          enum: ['low', 'medium', 'high', 'urgent']
        }
      }
    }
  }
});

db.createCollection('blogcategories', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 50
        },
        color: {
          bsonType: 'string',
          pattern: '^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$'
        }
      }
    }
  }
});

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });

db.blogs.createIndex({ slug: 1 }, { unique: true });
db.blogs.createIndex({ status: 1, publishedAt: -1 });
db.blogs.createIndex({ category: 1, status: 1 });
db.blogs.createIndex({ author: 1, status: 1 });
db.blogs.createIndex({ tags: 1 });

db.projects.createIndex({ slug: 1 }, { unique: true });
db.projects.createIndex({ category: 1, status: 1 });
db.projects.createIndex({ isFeatured: 1, isPublic: 1 });
db.projects.createIndex({ technologies: 1 });

db.comments.createIndex({ targetType: 1, targetId: 1 });
db.comments.createIndex({ author: 1 });
db.comments.createIndex({ isApproved: 1, createdAt: -1 });

db.messages.createIndex({ status: 1, createdAt: -1 });
db.messages.createIndex({ isRead: 1, createdAt: -1 });
db.messages.createIndex({ email: 1 });

db.notifications.createIndex({ recipient: 1, isRead: 1, createdAt: -1 });
db.notifications.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

db.blogcategories.createIndex({ slug: 1 }, { unique: true });
db.blogcategories.createIndex({ isActive: 1, sortOrder: 1 });

// Create default admin user
db.users.insertOne({
  name: 'مدير النظام',
  email: 'admin@alomari.developer.com',
  password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/4Qz8K2a', // password: admin123
  role: 'admin',
  isActive: true,
  isEmailVerified: true,
  preferences: {
    language: 'ar',
    theme: 'light',
    notifications: {
      email: true,
      push: true
    }
  },
  createdAt: new Date(),
  updatedAt: new Date()
});

// Create default blog categories
db.blogcategories.insertMany([
  {
    name: 'تطوير الويب',
    slug: 'web-development',
    description: 'مقالات عن تطوير الويب والتقنيات الحديثة',
    color: '#007bff',
    icon: 'fas fa-code',
    isActive: true,
    sortOrder: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'الذكاء الاصطناعي',
    slug: 'artificial-intelligence',
    description: 'مقالات عن الذكاء الاصطناعي والتعلم الآلي',
    color: '#28a745',
    icon: 'fas fa-brain',
    isActive: true,
    sortOrder: 2,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'تطوير التطبيقات',
    slug: 'app-development',
    description: 'مقالات عن تطوير تطبيقات الهاتف وسطح المكتب',
    color: '#ffc107',
    icon: 'fas fa-mobile-alt',
    isActive: true,
    sortOrder: 3,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'قواعد البيانات',
    slug: 'databases',
    description: 'مقالات عن قواعد البيانات وإدارة البيانات',
    color: '#dc3545',
    icon: 'fas fa-database',
    isActive: true,
    sortOrder: 4,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'نصائح وتطوير',
    slug: 'tips-development',
    description: 'نصائح ومقالات تطويرية عامة',
    color: '#6f42c1',
    icon: 'fas fa-lightbulb',
    isActive: true,
    sortOrder: 5,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print('Database initialized successfully!');