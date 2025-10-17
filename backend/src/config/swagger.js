const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Tareq Al-Omari Portfolio API',
      version: '1.0.0',
      description: `# Tareq Al-Omari Portfolio — API Reference

Full-stack portfolio API built with Express + PostgreSQL.
بكالوريوس علوم حاسوب — جامعة إب 2022-2026

## Base URL
Development: \`http://localhost:5000/api\`
Production: \`https://api.tareqalomari.dev/api\`

## Auth
All protected endpoints require \`Authorization: Bearer <token>\` header.
Token expiry: 7 days. Obtain token via \`POST /api/auth/login\`.`,
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Development' },
      { url: 'https://api.tareqalomari.dev', description: 'Production' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', description: 'Error message' },
          },
        },
        ValidationError: {
          type: 'object',
          properties: {
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  msg: { type: 'string' },
                  param: { type: 'string' },
                  location: { type: 'string' },
                },
              },
            },
          },
        },
        HealthResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid' },
                email: { type: 'string', format: 'email' },
                name: { type: 'string' },
                role: { type: 'string', enum: ['admin'] },
              },
            },
          },
        },
        UserResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            role: { type: 'string', enum: ['admin'] },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Project: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title_en: { type: 'string', description: 'English title' },
            title_ar: { type: 'string', description: 'Arabic title' },
            slug: { type: 'string', example: 'my-project' },
            description_en: { type: 'string' },
            description_ar: { type: 'string' },
            brief_en: { type: 'string' },
            brief_ar: { type: 'string' },
            role: { type: 'string' },
            tech_stack: { type: 'array', items: { type: 'string' } },
            year: { type: 'integer', minimum: 2015, maximum: 2030 },
            timeline: { type: 'string' },
            github_url: { type: 'string', format: 'uri' },
            live_url: { type: 'string', format: 'uri' },
            featured: { type: 'boolean' },
            display_order: { type: 'integer' },
            category: { type: 'string', enum: ['backend', 'fullstack', 'ai', 'mobile', 'innovative', 'desktop', 'tool', 'other'] },
            status: { type: 'string', enum: ['draft', 'published'] },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
            images: {
              type: 'array',
              items: { $ref: '#/components/schemas/ProjectImage' },
            },
          },
        },
        ProjectImage: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            project_id: { type: 'string', format: 'uuid' },
            url: { type: 'string', example: '/uploads/img.jpg' },
            alt_text: { type: 'string' },
            display_order: { type: 'integer' },
          },
        },
        PaginatedProjects: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { $ref: '#/components/schemas/Project' } },
            meta: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                totalPages: { type: 'integer' },
              },
            },
          },
        },
        ProjectInput: {
          type: 'object',
          required: ['title_en', 'title_ar', 'slug'],
          properties: {
            title_en: { type: 'string', description: 'English title (required)' },
            title_ar: { type: 'string', description: 'Arabic title (required)' },
            slug: { type: 'string', pattern: '^[a-z0-9-]+$', description: 'URL slug (required)' },
            description_en: { type: 'string' },
            description_ar: { type: 'string' },
            brief_en: { type: 'string' },
            brief_ar: { type: 'string' },
            role: { type: 'string' },
            tech_stack: { type: 'array', items: { type: 'string' } },
            year: { type: 'integer', minimum: 2015, maximum: 2030 },
            timeline: { type: 'string' },
            github_url: { type: 'string', format: 'uri' },
            live_url: { type: 'string', format: 'uri' },
            category: { type: 'string', enum: ['backend', 'fullstack', 'ai', 'mobile', 'innovative', 'desktop', 'tool', 'other'] },
          },
        },
        ProjectUpdate: {
          type: 'object',
          properties: {
            title_en: { type: 'string' },
            title_ar: { type: 'string' },
            slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
            description_en: { type: 'string' },
            description_ar: { type: 'string' },
            brief_en: { type: 'string' },
            brief_ar: { type: 'string' },
            role: { type: 'string' },
            tech_stack: { type: 'array', items: { type: 'string' } },
            year: { type: 'integer', minimum: 2015, maximum: 2030 },
            timeline: { type: 'string' },
            github_url: { type: 'string', format: 'uri' },
            live_url: { type: 'string', format: 'uri' },
            featured: { type: 'boolean' },
            status: { type: 'string', enum: ['draft', 'published'] },
            category: { type: 'string', enum: ['backend', 'fullstack', 'ai', 'mobile', 'innovative', 'desktop', 'tool', 'other'] },
            display_order: { type: 'integer' },
          },
        },
        ReorderInput: {
          type: 'object',
          required: ['orders'],
          properties: {
            orders: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  display_order: { type: 'integer' },
                },
              },
            },
          },
        },
        BlogPost: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title_en: { type: 'string' },
            title_ar: { type: 'string' },
            slug: { type: 'string' },
            excerpt_en: { type: 'string' },
            excerpt_ar: { type: 'string' },
            content_en: { type: 'string' },
            content_ar: { type: 'string' },
            cover_image: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            published: { type: 'boolean' },
            published_at: { type: 'string', format: 'date-time' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        PaginatedPosts: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { $ref: '#/components/schemas/BlogPost' } },
            meta: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                totalPages: { type: 'integer' },
              },
            },
          },
        },
        BlogInput: {
          type: 'object',
          required: ['title_en', 'title_ar', 'slug'],
          properties: {
            title_en: { type: 'string' },
            title_ar: { type: 'string' },
            slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
            excerpt_en: { type: 'string' },
            excerpt_ar: { type: 'string' },
            content_en: { type: 'string' },
            content_ar: { type: 'string' },
            cover_image: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            published: { type: 'boolean' },
          },
        },
        Message: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            subject: { type: 'string' },
            message: { type: 'string' },
            is_read: { type: 'boolean' },
            replied: { type: 'boolean' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        MessageInput: {
          type: 'object',
          required: ['name', 'email', 'message'],
          properties: {
            name: { type: 'string', minLength: 1 },
            email: { type: 'string', format: 'email' },
            subject: { type: 'string' },
            message: { type: 'string', minLength: 10 },
          },
        },
        UnreadCount: {
          type: 'object',
          properties: {
            count: { type: 'integer' },
          },
        },
        Skill: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            category: { type: 'string' },
            proficiency: { type: 'integer', minimum: 1, maximum: 5 },
            display_order: { type: 'integer' },
            icon: { type: 'string', nullable: true },
          },
        },
        SkillInput: {
          type: 'object',
          required: ['name', 'category'],
          properties: {
            name: { type: 'string' },
            category: { type: 'string' },
            proficiency: { type: 'integer', minimum: 1, maximum: 5 },
            icon: { type: 'string' },
          },
        },
        SkillUpdate: {
          type: 'object',
          required: ['name', 'category'],
          properties: {
            name: { type: 'string' },
            category: { type: 'string' },
            proficiency: { type: 'integer', minimum: 1, maximum: 5 },
            icon: { type: 'string' },
            display_order: { type: 'integer' },
          },
        },
        SettingsResponse: {
          type: 'object',
          description: 'Flat key-value object from settings table',
          additionalProperties: true,
        },
        SettingInput: {
          type: 'object',
          required: ['key', 'value'],
          properties: {
            key: { type: 'string', description: 'Setting key' },
            value: { description: 'Setting value (any JSON-compatible type)' },
          },
        },
        UploadResponse: {
          type: 'object',
          properties: {
            url: { type: 'string', example: '/uploads/uuid-file.jpg' },
            filename: { type: 'string', example: 'uuid-file.jpg' },
            size: { type: 'integer' },
            mimetype: { type: 'string', example: 'image/jpeg' },
          },
        },
      },
    },
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Health check / فحص صحة الخادم',
          description: 'Returns server status and current timestamp. / يعيد حالة الخادم والطابع الزمني.',
          responses: {
            200: {
              description: 'Server is healthy / الخادم يعمل',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/HealthResponse' } } },
            },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login / تسجيل الدخول',
          description: 'Authenticate and receive JWT token. Rate limited: 5 attempts per 15 minutes. / مصادقة واستلام توكن JWT. حد: 5 محاولات كل 15 دقيقة.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'admin@tareqalomari.dev' },
                    password: { type: 'string', format: 'password', example: 'admin123' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login successful', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
            401: { description: 'Invalid credentials', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            429: { description: 'Too many login attempts', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get current user / بيانات المستخدم الحالي',
          description: 'Returns the authenticated user profile. / يعيد بيانات المستخدم المُصادق.',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'User profile', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserResponse' } } } },
            401: { description: 'Missing or invalid token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/auth/password': {
        put: {
          tags: ['Auth'],
          summary: 'Change password / تغيير كلمة المرور',
          description: 'Update the authenticated user password. / تحديث كلمة مرور المستخدم.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['currentPassword', 'newPassword'],
                  properties: {
                    currentPassword: { type: 'string', format: 'password' },
                    newPassword: { type: 'string', format: 'password', minLength: 6 },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Password updated', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            400: { description: 'Current password is incorrect', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/projects': {
        get: {
          tags: ['Projects'],
          summary: 'List projects / قائمة المشاريع',
          description: 'Get paginated list of projects with optional filters. / قائمة متقطعة للمشاريع مع فلترة اختيارية.',
          parameters: [
            { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Filter by category / فلترة حسب التصنيف' },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['draft', 'published'] }, description: 'Filter by status / فلترة حسب الحالة' },
            { name: 'featured', in: 'query', schema: { type: 'boolean' }, description: 'Filter featured only / المشاريع المميزة فقط' },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number / رقم الصفحة' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Items per page / عدد العناصر' },
          ],
          responses: {
            200: { description: 'Paginated project list', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedProjects' } } } },
          },
        },
        post: {
          tags: ['Projects'],
          summary: 'Create project / إنشاء مشروع',
          description: 'Create a new project. Requires admin auth. / إنشاء مشروع جديد. يتطلب صلاحية مشرف.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ProjectInput' } } },
          },
          responses: {
            201: { description: 'Project created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Project' } } } },
            400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/projects/{slug}': {
        get: {
          tags: ['Projects'],
          summary: 'Get project by slug / مشروع حسب slug',
          description: 'Returns a single project with its images. / يعيد مشروعاً واحداً مع صوره.',
          parameters: [
            { name: 'slug', in: 'path', required: true, schema: { type: 'string' }, description: 'Project slug / معرف المشروع' },
          ],
          responses: {
            200: { description: 'Project details', content: { 'application/json': { schema: { $ref: '#/components/schemas/Project' } } } },
            404: { description: 'Project not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/projects/{id}': {
        put: {
          tags: ['Projects'],
          summary: 'Update project / تحديث مشروع',
          description: 'Partial update of a project by ID. / تحديث جزئي لمشروع حسب المعرف.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'Project ID / معرف المشروع' },
          ],
          requestBody: {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ProjectUpdate' } } },
          },
          responses: {
            200: { description: 'Project updated', content: { 'application/json': { schema: { $ref: '#/components/schemas/Project' } } } },
            400: { description: 'No fields to update', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Project not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
        delete: {
          tags: ['Projects'],
          summary: 'Delete project / حذف مشروع',
          description: 'Delete a project by ID. / حذف مشروع حسب المعرف.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'Project ID / معرف المشروع' },
          ],
          responses: {
            200: { description: 'Project deleted', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Project not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/projects/reorder/batch': {
        put: {
          tags: ['Projects'],
          summary: 'Reorder projects / ترتيب المشاريع',
          description: 'Batch update display order for projects. / تحديث ترتيب المشاريع دفعة واحدة.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ReorderInput' } } },
          },
          responses: {
            200: { description: 'Reordered', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/blog': {
        get: {
          tags: ['Blog'],
          summary: 'List blog posts / قائمة المقالات',
          description: 'Get paginated list of blog posts (content excluded from list). / قائمة متقطعة للمقالات (بدون المحتوى).',
          parameters: [
            { name: 'published', in: 'query', schema: { type: 'boolean' }, description: 'Filter published only / المنشورة فقط' },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          ],
          responses: {
            200: { description: 'Paginated post list', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedPosts' } } } },
          },
        },
        post: {
          tags: ['Blog'],
          summary: 'Create blog post / إنشاء مقال',
          description: 'Create a new blog post. / إنشاء مقال جديد.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/BlogInput' } } },
          },
          responses: {
            201: { description: 'Post created', content: { 'application/json': { schema: { $ref: '#/components/schemas/BlogPost' } } } },
            400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/blog/{slug}': {
        get: {
          tags: ['Blog'],
          summary: 'Get blog post by slug / مقال حسب slug',
          description: 'Returns full post with content. Use ?admin=true to view drafts. / يعيد المقال كاملاً مع المحتوى. استخدم ?admin=true لعرض المسودات.',
          parameters: [
            { name: 'slug', in: 'path', required: true, schema: { type: 'string' }, description: 'Post slug / معرف المقال' },
            { name: 'admin', in: 'query', schema: { type: 'boolean' }, description: 'Bypass published filter / تجاوز فلتر النشر' },
          ],
          responses: {
            200: { description: 'Post details', content: { 'application/json': { schema: { $ref: '#/components/schemas/BlogPost' } } } },
            404: { description: 'Post not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/blog/{id}': {
        put: {
          tags: ['Blog'],
          summary: 'Update blog post / تحديث مقال',
          description: 'Partial update of a blog post. / تحديث جزئي لمقال.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          requestBody: {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/BlogInput' } } },
          },
          responses: {
            200: { description: 'Post updated', content: { 'application/json': { schema: { $ref: '#/components/schemas/BlogPost' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Post not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
        delete: {
          tags: ['Blog'],
          summary: 'Delete blog post / حذف مقال',
          description: 'Delete a blog post. / حذف مقال.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          responses: {
            200: { description: 'Post deleted', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Post not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/messages': {
        get: {
          tags: ['Messages'],
          summary: 'List messages / قائمة الرسائل',
          description: 'Get all messages (admin only). / جميع الرسائل (للمشرف فقط).',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Messages list', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Message' } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
        post: {
          tags: ['Messages'],
          summary: 'Send message / إرسال رسالة',
          description: 'Send a contact message (public, no auth required). / إرسال رسالة تواصل (عام، لا يتطلب مصادقة).',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageInput' } } },
          },
          responses: {
            201: { description: 'Message sent', content: { 'application/json': { schema: { $ref: '#/components/schemas/Message' } } } },
            400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } } },
          },
        },
      },
      '/api/messages/unread/count': {
        get: {
          tags: ['Messages'],
          summary: 'Unread messages count / عدد الرسائل غير المقروءة',
          description: 'Get count of unread messages (admin only). / عدد الرسائل غير المقروءة (للمشرف فقط).',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Unread count', content: { 'application/json': { schema: { $ref: '#/components/schemas/UnreadCount' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/messages/{id}/read': {
        put: {
          tags: ['Messages'],
          summary: 'Mark message as read / تعليم كمقروء',
          description: 'Mark a message as read (admin only). / تعليم رسالة كمقروءة.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          responses: {
            200: { description: 'Marked as read', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/messages/{id}': {
        delete: {
          tags: ['Messages'],
          summary: 'Delete message / حذف رسالة',
          description: 'Delete a message (admin only). / حذف رسالة.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          responses: {
            200: { description: 'Message deleted', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/skills': {
        get: {
          tags: ['Skills'],
          summary: 'List skills / قائمة المهارات',
          description: 'Get all skills. Public endpoint. / جميع المهارات. نقطة عامة.',
          responses: {
            200: { description: 'Skills list', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Skill' } } } } },
          },
        },
        post: {
          tags: ['Skills'],
          summary: 'Create skill / إضافة مهارة',
          description: 'Create a new skill (admin only). / إضافة مهارة جديدة.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SkillInput' } } },
          },
          responses: {
            201: { description: 'Skill created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Skill' } } } },
            400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/skills/{id}': {
        put: {
          tags: ['Skills'],
          summary: 'Update skill / تحديث مهارة',
          description: 'Update all fields of a skill (admin only). CAUTION: updates ALL fields. / تحديث جميع حقول المهارة. تنبيه: يحدّث جميع الحقول.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SkillUpdate' } } },
          },
          responses: {
            200: { description: 'Skill updated', content: { 'application/json': { schema: { $ref: '#/components/schemas/Skill' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'Skill not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
        delete: {
          tags: ['Skills'],
          summary: 'Delete skill / حذف مهارة',
          description: 'Delete a skill (admin only). / حذف مهارة.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          ],
          responses: {
            200: { description: 'Skill deleted', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/settings': {
        get: {
          tags: ['Settings'],
          summary: 'Get settings / الإعدادات',
          description: 'Returns all settings as a flat JSON object. / يعيد جميع الإعدادات ككائن JSON.',
          responses: {
            200: { description: 'Settings object', content: { 'application/json': { schema: { $ref: '#/components/schemas/SettingsResponse' } } } },
          },
        },
        put: {
          tags: ['Settings'],
          summary: 'Update setting / تحديث إعداد',
          description: 'Upsert a setting by key (admin only). / إنشاء أو تحديث إعداد.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SettingInput' } } },
          },
          responses: {
            200: { description: 'Setting updated', content: { 'application/json': { schema: { type: 'object', properties: { key: { type: 'string' }, value: {} } } } } },
            400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/upload': {
        post: {
          tags: ['Upload'],
          summary: 'Upload file / رفع ملف',
          description: 'Upload an image or PDF file. Allowed: jpg, png, gif, webp, svg, pdf. Max: 5MB. / رفع صورة أو ملف PDF.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  properties: {
                    file: { type: 'string', format: 'binary', description: 'File to upload / الملف المراد رفعه' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'File uploaded', content: { 'application/json': { schema: { $ref: '#/components/schemas/UploadResponse' } } } },
            400: { description: 'No file uploaded', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/upload/{filename}': {
        delete: {
          tags: ['Upload'],
          summary: 'Delete file / حذف ملف',
          description: 'Delete an uploaded file by filename. / حذف ملف مرفوع حسب اسم الملف.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'filename', in: 'path', required: true, schema: { type: 'string' }, description: 'Filename to delete / اسم الملف' },
          ],
          responses: {
            200: { description: 'File deleted', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
            401: { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            404: { description: 'File not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJsdoc(options);
