# 01 - نظرة عامة على بنية النظام (System Architecture Overview)

## ملخص تنفيذي

بنية نظام Portfolio طارق العمري تتبع نمط **العمارة ثلاثية الطبقات (Three-Tier Architecture)**:
- **الواجهة الأمامية**: Next.js (App Router، TypeScript، Tailwind v4)
- **الخادم الخلفي**: Express.js REST API (Node.js)
- **قاعدة البيانات**: PostgreSQL (8 جداول، مفاتيح UUID)

النظام يدعم اللغة العربية كلغة أساسية مع RTL كامل واللغة الإنجليزية كلغة ثانوية، ويخدم واجهتين: الموقع العام ولوحة التحكم الإدارية.

---

## رسم معماري عالي المستوى (High-Level Architecture)

```mermaid
graph TB
    subgraph "Client Layer"
        A[Browser User] --> B["Next.js Frontend (App Router)"]
        B --> C["Public Site<br/>7 Pages"]
        B --> D["Admin Dashboard<br/>6 Sections"]
    end

    subgraph "API Layer (Express.js)"
        E["REST API<br/>Port 5000"]
        F["Auth API<br/>/api/auth"]
        G["Projects API<br/>/api/projects"]
        H["Blog API<br/>/api/blog"]
        I["Messages API<br/>/api/messages"]
        J["Skills API<br/>/api/skills"]
        K["Settings API<br/>/api/settings"]
        L["Upload API<br/>/api/upload"]
    end

    subgraph "Data Layer"
        M["PostgreSQL<br/>Database"]
        N["File System<br/>uploads/"]
    end

    C -->|"HTTP/REST"| E
    D -->|"HTTP/REST + JWT"| E
    E --> F
    E --> G
    E --> H
    E --> I
    E --> J
    E --> K
    E --> L
    F --> M
    G --> M
    H --> M
    I --> M
    J --> M
    K --> M
    L --> N
```

---

## مخطط علاقات الكيانات (ERD)

```mermaid
erDiagram
    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar name
        varchar role
        timestamp created_at
        timestamp updated_at
    }

    projects {
        uuid id PK
        varchar title_en
        varchar title_ar
        varchar slug UK
        text description_en
        text description_ar
        varchar brief_en
        varchar brief_ar
        varchar role
        jsonb tech_stack
        int year
        varchar timeline
        varchar github_url
        varchar live_url
        boolean featured
        int display_order
        varchar category
        varchar status
        timestamp created_at
        timestamp updated_at
    }

    project_images {
        uuid id PK
        uuid project_id FK
        varchar url
        varchar alt_text
        int display_order
    }

    blog_posts {
        uuid id PK
        varchar title_en
        varchar title_ar
        varchar slug UK
        text excerpt_en
        text excerpt_ar
        text content_en
        text content_ar
        varchar cover_image
        jsonb tags
        boolean published
        timestamp published_at
        timestamp created_at
        timestamp updated_at
    }

    messages {
        uuid id PK
        varchar name
        varchar email
        varchar subject
        text message
        boolean is_read
        boolean replied
        timestamp created_at
    }

    skills {
        uuid id PK
        varchar name
        varchar category
        int proficiency
        int display_order
        varchar icon
    }

    settings {
        varchar key PK
        jsonb value
    }

    projects ||--o{ project_images : "has"
```

---

## آلة حالة المشروع (Project State Machine)

```mermaid
stateDiagram-v2
    [*] --> draft: إنشاء مشروع جديد
    draft --> published: نشر (toggle published=true)
    draft --> archived: أرشفة يدوية
    published --> draft: إلغاء النشر (toggle published=false)
    published --> archived: أرشفة يدوية
    archived --> draft: إعادة فتح
    draft --> [*]: حذف
    published --> [*]: حذف
    archived --> [*]: حذف

    note right of draft
        الحالة الافتراضية
        عند إنشاء مشروع
    end note

    note right of published
        مرئي للزوار
        يظهر في الموقع العام
    end note

    note right of archived
        غير مرئي للزوار
        محفوظ للرجوع إليه
    end note
```

---

## مخططات التسلسل (Sequence Diagrams)

### 1. تصفح الزائر للمعرض (User Browsing Portfolio)

```mermaid
sequenceDiagram
    actor Visitor as زائر
    participant FE as Next.js Frontend
    participant API as Express API
    participant DB as PostgreSQL

    Visitor->>FE: يفتح الموقع (GET /)
    FE->>API: GET /api/settings
    API->>DB: SELECT * FROM settings
    DB-->>API: بيانات الإعدادات
    API-->>FE: JSON { site_title, about_text, ... }
    FE-->>Visitor: الصفحة الرئيسية مع البيانات

    Visitor->>FE: ينقر على "المشاريع"
    FE->>API: GET /api/projects
    API->>DB: SELECT * FROM projects WHERE status='published' ORDER BY display_order
    DB-->>API: قائمة المشاريع
    API-->>FE: JSON [{ title_ar, slug, ... }]
    FE-->>Visitor: صفحة المشاريع

    Visitor->>FE: يفتح مشروع معين
    FE->>API: GET /api/projects/:slug
    API->>DB: SELECT * FROM projects WHERE slug=$1
    API->>DB: SELECT * FROM project_images WHERE project_id=$1
    DB-->>API: بيانات المشروع + الصور
    API-->>FE: JSON { title_ar, description_ar, images }
    FE-->>Visitor: صفحة تفاصيل المشروع
```

### 2. نشر مقال في المدونة (Admin Publishing Blog Post)

```mermaid
sequenceDiagram
    actor Admin as مشرف
    participant FE as Admin Dashboard
    participant API as Express API
    participant DB as PostgreSQL

    Admin->>FE: يكتب مقالاً ويضغط "نشر"
    FE->>FE: التحقق من صحة الحقول
    alt حقل ناقص
        FE-->>Admin: رسالة خطأ: الحقول مطلوبة
    end

    FE->>API: POST /api/blog { Authorization: Bearer JWT }
    API->>API: التحقق من صحة JWT
    API->>API: التحقق من صحة الحقول (express-validator)

    alt Token غير صالح
        API-->>FE: 401 Unauthorized
        FE-->>Admin: "جلسة منتهية، الرجاء إعادة تسجيل الدخول"
    end

    API->>DB: INSERT INTO blog_posts (title_en, title_ar, slug, content_en, content_ar, published, published_at)
    DB-->>API: تم الإدراج
    API-->>FE: 201 Created { id, slug }
    FE-->>Admin: "تم نشر المقال بنجاح ✓"
```

### 3. إرسال نموذج الاتصال (Contact Form Submission)

```mermaid
sequenceDiagram
    actor Visitor as زائر
    participant FE as Next.js Frontend
    participant API as Express API
    participant DB as PostgreSQL

    Visitor->>FE: يملأ النموذج (الاسم، البريد، الموضوع، الرسالة)
    FE->>FE: التحقق من صحة المدخلات (validation)
    alt حقل فارغ أو بريد غير صالح
        FE-->>Visitor: رسالة خطأ باللغة العربية
    end

    FE->>API: POST /api/messages { name, email, subject, message }
    API->>API: التحقق من صحة الطلب
    API->>DB: INSERT INTO messages (name, email, subject, message, is_read)
    DB-->>API: تم الإدراج
    API-->>FE: 201 Created { id, message: "تم إرسال رسالتك بنجاح" }

    FE-->>Visitor: رسالة تأكيد "شكراً لتواصلك، سيتم الرد قريباً"

    Note over Admin: لاحقاً
    Actor Admin as مشرف
    Admin->>FE: يفتح صندوق الوارد
    FE->>API: GET /api/messages (مع JWT)
    API->>DB: SELECT * FROM messages ORDER BY created_at DESC
    DB-->>API: جميع الرسائل
    API-->>FE: JSON Array
    FE-->>Admin: قائمة الرسائل
    Admin->>FE: يقرأ الرسالة
    FE->>API: PUT /api/messages/:id/read
    API->>DB: UPDATE messages SET is_read=true
```

---

## شجرة المكونات الأمامية (Frontend Component Tree)

```
App (layout.tsx)
├── Public Site
│   ├── HomePage
│   │   ├── HeroSection
│   │   ├── FeaturedProjects
│   │   ├── SkillsCloud
│   │   └── ContactCTA
│   ├── ProjectsPage
│   │   ├── ProjectFilters (حسب التصنيف)
│   │   ├── ProjectGrid
│   │   │   └── ProjectCard (× N)
│   │   └── ProjectDetailPage
│   │       ├── ProjectHeader
│   │       ├── ImageGallery
│   │       ├── TechStackBadges
│   │       └── ProjectLinks (GitHub, Live)
│   ├── BlogPage
│   │   ├── BlogCard (× N)
│   │   └── BlogPostPage
│   │       ├── BlogHeader
│   │       ├── BlogContent
│   │       └── TagsList
│   ├── AboutPage
│   │   ├── BioSection
│   │   ├── SkillsMatrix
│   │   └── Timeline
│   └── ContactPage
│       ├── ContactForm
│       └── ContactInfo
│
├── Admin Dashboard
│   ├── DashboardLayout (Sidebar + Header)
│   ├── LoginPage
│   ├── ProjectsManager
│   │   ├── ProjectList
│   │   ├── ProjectForm (Create/Edit)
│   │   └── ImageUploader
│   ├── BlogManager
│   │   ├── PostList
│   │   └── PostEditor (Rich Text)
│   ├── MessagesInbox
│   │   └── MessageDetail
│   ├── SkillsManager
│   │   └── SkillForm
│   └── SettingsPage
│
└── Shared Components
    ├── LanguageSwitcher (عربي / EN)
    ├── ThemeToggle (RTL/LTR)
    ├── LoadingSpinner
    ├── ErrorBoundary
    └── SEOHead
```

---

## ملخص القرارات التصميمية الأساسية (Key Design Decisions)

| القرار | الخيار المختار | البديل | المبرر |
|--------|---------------|--------|--------|
| إطار الواجهة | Next.js (App Router) | React SPA (Vite) | SSR لتحسين SEO، ISR للمحتوى الثابت، مسارات ملفات تلقائية |
| إطار الخادم | Express.js | NestJS | بساطة، تحكم كامل، حجم مشروع لا يتطلب هيكل NestJS |
| قاعدة البيانات | PostgreSQL + pg | MongoDB + Mongoose | بيانات مهيكلة، JSONB للمرونة، استعلامات SQL متقدمة |
| المصادقة | JWT (Bearer Token) | Session/Cookie | REST API يتناسب مع عمارة بدون حالة، يدعم التطبيقات المختلفة |
| التصميم | Tailwind CSS v4 | styled-components | إنتاجية أعلى، حجم حزمة أصغر، لا JavaScript وقت التشغيل |
| اللغة | TypeScript | JavaScript | أمان أنواع، تحسين تجربة التطوير، كشف أخطاء وقت الترجمة |
| الوصول للبيانات | pg مباشر | Prisma / ORM | تحكم كامل باستعلامات SQL، أداء أعلى، إظهار مهارات SQL |
| رفع الملفات | Multer (محلي) | Cloud CDN (S3) | تكلفة صفرية حالياً، بساطة، يمكن الترقية لاحقاً |
| تقسيم النظام | Monolith معياري | Microservices | نطاق المشروع لا يستدعي تعقيد الخدمات المصغرة |
| أولوية اللغة | RTL (عربي) أولاً | LTR مع RTL fallback | الجمهور الأساسي عربي، تجربة أفضل للمستخدم العربي |
