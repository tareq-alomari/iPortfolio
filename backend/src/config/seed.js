const db = require('./database');
const bcrypt = require('bcryptjs');

module.exports = async function seed() {
  console.log('Seeding database...');

  // === USER ===
  const passwordHash = await bcrypt.hash('admin123', 10);
  await db.query(
    `INSERT INTO users (email, password_hash, name, role)
     VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
    ['admin@tareqalomari.dev', passwordHash, 'Tareq Al-Omari', 'admin']
  );

  // === SETTINGS (updated from CV) ===
  await db.query(`INSERT INTO settings (key, value) VALUES
    ('site_title', '"\\u0637\\u0627\\u0631\\u0642 \\u0641\\u0636\\u0644 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a - \\u0645\\u0647\\u0646\\u062f\\u0633 \\u0628\\u0631\\u0645\\u062c\\u064a\\u0627\\u062a"'),
    ('site_description', '"\\u0627\\u0644\\u0645\\u0648\\u0642\\u0639 \\u0627\\u0644\\u0634\\u062e\\u0635\\u064a \\u0644\\u0637\\u0627\\u0631\\u0642 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a"'),
    ('email', '"tareq.software.developer@gmail.com"'),
    ('phone', '"+967772420264 / +967715299909"'),
    ('location', '"Yemen - Ibb City"'),
    ('about_text_ar', '"مهندس برمجيات متخصص في برمجة الواجهات الخلفية لتطبيقات الويب والأنظمة، يسعى لتطوير حلول تقنية قابلة للتوسع وعالية الجودة وفق أفضل ممارسات هندسة البرمجيات (تحليل وتصميم النظم، كتابة الكود النظيف)، مع دمج تقنيات الذكاء الاصطناعي في المشاريع التقنية."'),
    ('about_text_en', '"Software Engineer specialized in Backend development for web applications and systems, striving to develop scalable and high-quality technical solutions according to best software engineering practices (system analysis and design, writing clean code), with the integration of AI technologies into technical projects."')
  ON CONFLICT (key) DO NOTHING;`);
  // NOTE: DO NOTHING (not DO UPDATE) — this seed runs on every production boot,
  // so overwriting here would silently revert admin edits after each restart.

  // === SKILLS (updated from CV) ===
  const skills = [
    { name: '.NET (C#)', nameAr: '.NET (C#)', category: 'language', proficiency: 5, order: 1 },
    { name: 'Django (Python)', nameAr: 'Django (Python)', category: 'language', proficiency: 5, order: 2 },
    { name: 'Node.js + Express', nameAr: 'Node.js + Express', category: 'language', proficiency: 4, order: 3 },
    { name: 'React', nameAr: 'ريأكت', category: 'language', proficiency: 4, order: 4 },
    { name: 'Flask', nameAr: 'فلاسك', category: 'language', proficiency: 4, order: 5 },
    { name: 'WPF (C#)', nameAr: 'WPF (C#)', category: 'language', proficiency: 4, order: 6 },
    { name: 'C++', nameAr: 'سي بلس بلس', category: 'language', proficiency: 3, order: 7 },
    { name: 'PostgreSQL', nameAr: 'PostgreSQL', category: 'database', proficiency: 5, order: 8 },
    { name: 'MongoDB', nameAr: 'MongoDB', category: 'database', proficiency: 4, order: 9 },
    { name: 'SQLite', nameAr: 'SQLite', category: 'database', proficiency: 4, order: 10 },
    { name: 'Redis', nameAr: 'ريدس', category: 'database', proficiency: 3, order: 11 },
    { name: 'NoSQL', nameAr: 'NoSQL', category: 'database', proficiency: 3, order: 12 },
    { name: 'Docker', nameAr: 'دوكر', category: 'devops', proficiency: 4, order: 13 },
    { name: 'Git / GitHub', nameAr: 'جت/جتهب', category: 'devops', proficiency: 5, order: 14 },
    { name: 'Azure', nameAr: 'أزور', category: 'devops', proficiency: 3, order: 15 },
    { name: 'AWS', nameAr: 'AWS', category: 'devops', proficiency: 3, order: 16 },
    { name: 'Nginx', nameAr: 'Nginx', category: 'devops', proficiency: 3, order: 17 },
    { name: 'CloudFlare', nameAr: 'CloudFlare', category: 'devops', proficiency: 3, order: 18 },
    { name: 'Linux (Ubuntu)', nameAr: 'لينكس (أوبونتو)', category: 'devops', proficiency: 4, order: 19 },
    { name: 'AI / ML', nameAr: 'ذكاء اصطناعي / تعلم آلة', category: 'ai', proficiency: 4, order: 20 },
    { name: 'TensorFlow', nameAr: 'TensorFlow', category: 'ai', proficiency: 3, order: 21 },
    { name: 'Pandas', nameAr: 'بانداز', category: 'tool', proficiency: 4, order: 22 },
    { name: 'Postman', nameAr: 'بوستمان', category: 'tool', proficiency: 4, order: 23 },
    { name: 'Trello', nameAr: 'تريلو', category: 'tool', proficiency: 3, order: 24 },
    { name: 'RabbitMQ', nameAr: 'RabbitMQ', category: 'tool', proficiency: 3, order: 25 },
    { name: 'Microsoft Office', nameAr: 'مايكروسوفت أوفيس', category: 'tool', proficiency: 4, order: 26 },
    { name: 'Software Engineering', nameAr: 'هندسة برمجيات', category: 'methodology', proficiency: 4, order: 27 },
    { name: 'Requirements Analysis', nameAr: 'تحليل المتطلبات', category: 'methodology', proficiency: 4, order: 28 },
    { name: 'E-Marketing', nameAr: 'تسويق إلكتروني', category: 'methodology', proficiency: 3, order: 29 },
    { name: 'Agile / Scrum', nameAr: 'أجايل/سكرم', category: 'methodology', proficiency: 3, order: 30 },
  ];

  for (const skill of skills) {
    await db.query(
      `INSERT INTO skills (name, name_ar, category, proficiency, display_order)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
      [skill.name, skill.nameAr, skill.category, skill.proficiency, skill.order]
    );
  }

  // === PROJECTS (Based on CV) ===
  const projects = [
    // Platforms & Systems
    { title_en: 'Smart Shopping Agent System', title_ar: 'نظام الوكيل الذكي للتسوق', slug: 'smart-shopping-agent', brief_en: 'AI-powered price comparison system across multiple e-commerce platforms with real-time data aggregation and smart recommendations.', brief_ar: 'نظام مقارنة أسعار ذكي عبر منصات تسوق متعددة مع تجميع بيانات فوري وتوصيات ذكية.', tech: ['Django', 'PostgreSQL', 'AI/ML', 'REST APIs'], year: 2024, category: 'fullstack', featured: true, order: 1 },
    { title_en: 'Al-Hajjaji Real Estate Platform', title_ar: 'منصة الحجاجي العقارية', slug: 'al-hajjaji-real-estate', brief_en: 'Comprehensive real estate platform with property listings, search filters, agent management, and client inquiries.', brief_ar: 'منصة عقارية شاملة مع إعلانات عقارات وبحث متقدم وإدارة وكلاء واستفسارات العملاء.', tech: ['Django', 'PostgreSQL', 'Bootstrap', 'JavaScript'], year: 2024, category: 'fullstack', featured: true, order: 2 },
    { title_en: 'Malath Medical Clinic System', title_ar: 'نظام إدارة العيادات الطبية', slug: 'malath-medical-clinic', brief_en: 'Clinic management system with patient records, appointment scheduling, billing, and medical history tracking.', brief_ar: 'نظام إدارة عيادات طبية مع سجلات مرضى وجدولة مواعيد وفواتير وتاريخ طبي.', tech: ['Django', 'PostgreSQL', 'Bootstrap', 'JavaScript'], year: 2024, category: 'fullstack', featured: true, order: 3 },
    { title_en: 'Sunbul Coffee Trading Platform', title_ar: 'منصة سنبل لتجارة البن والقهوة', slug: 'sunbul-coffee-trading', brief_en: 'Coffee trading platform connecting growers, roasters, and buyers with inventory management and order tracking.', brief_ar: 'منصة تجارة قهوة تربط المزارعين والمحمّصين والمشترين مع إدارة مخزون وتتبع طلبات.', tech: ['Django', 'PostgreSQL', 'JavaScript', 'Stripe'], year: 2024, category: 'fullstack', featured: true, order: 4 },
    { title_en: 'School Management System', title_ar: 'نظام إدارة مدرسة', slug: 'school-management', brief_en: 'Comprehensive school management with student enrollment, staff tracking, grading, and timetable management.', brief_ar: 'نظام إدارة مدرسي شامل لتسجيل الطلاب وتتبع الموظفين والدرجات والجداول.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 5 },
    { title_en: 'Digital Magazine Marketing Platform', title_ar: 'منصة المجلات الرقمية', slug: 'digital-magazine-platform', brief_en: 'Digital magazine publishing and marketing platform with subscription management, analytics, and content delivery.', brief_ar: 'منصة نشر وتسويق مجلات رقمية مع إدارة اشتراكات وتحليلات وتوصيل محتوى.', tech: ['Django', 'PostgreSQL', 'Redis', 'Docker'], year: 2024, category: 'fullstack', featured: false, order: 6 },
    { title_en: 'AI Tools Hub Platform', title_ar: 'منصة أدوات الذكاء الاصطناعي (AI Tools Hub)', slug: 'ai-tools-hub', brief_en: 'Centralized platform aggregating multiple AI tools and services with a unified interface and API gateway.', brief_ar: 'منصة مركزية تجمع عدة أدوات وخدمات ذكاء اصطناعي بواجهة موحّدة.', tech: ['Django', 'PostgreSQL', 'Docker', 'REST APIs'], year: 2024, category: 'fullstack', featured: false, order: 7 },

    // Applications
    { title_en: 'Ratel App — Quran & Sunnah', title_ar: 'تطبيق رتل للقرآن والسنة', slug: 'ratel-app', brief_en: 'Mobile application for Quran recitation, memorization, Hadith library, and Islamic learning resources.', brief_ar: 'تطبيق جوال لتلاوة القرآن وحفظه ومكتبة أحاديث وموارد تعليم إسلامي.', tech: ['Flutter', 'Dart', 'Firebase', 'PostgreSQL'], year: 2024, category: 'mobile', featured: true, order: 8 },
    { title_en: 'AN Communication App — Local Network', title_ar: 'تطبيق التواصل عبر الشبكة المحلية (LAN)', slug: 'an-communication-app', brief_en: 'Local network communication app for seamless file sharing and messaging between PC and Android devices.', brief_ar: 'تطبيق تواصل عبر الشبكة المحلية لمشاركة الملفات والرسائل بين الكمبيوتر والأندرويد.', tech: ['C#', 'WPF', 'Android', 'WiFi', 'Socket'], year: 2023, category: 'desktop', featured: false, order: 9 },
    { title_en: 'Banking Management System', title_ar: 'نظام إدارة بنك', slug: 'banking-management-system', brief_en: 'Desktop banking management system with account management, transactions, reporting, and audit trail.', brief_ar: 'نظام إدارة بنكي لسطح المكتب مع إدارة حسابات ومعاملات وتقارير وسجل تدقيق.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 10 },
    { title_en: 'Rental Management App', title_ar: 'تطبيق إدارة الإيجارات', slug: 'rental-management-app', brief_en: 'Desktop application for managing rental properties, tenants, lease agreements, and payment tracking.', brief_ar: 'تطبيق سطح مكتب لإدارة العقارات المؤجرة والمستأجرين وعقود الإيجار وتتبع المدفوعات.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 11 },
    { title_en: 'Arabic Programming Language (Yemen)', title_ar: 'لغة برمجة عربية مع بيئة تطوير (IDE)', slug: 'arabic-programming-language', brief_en: 'Educational programming language with full Arabic syntax, including an IDE, for beginners to learn programming concepts.', brief_ar: 'لغة برمجة تعليمية بصياغة عربية كاملة مع بيئة تطوير متكاملة للمبتدئين.', tech: ['Python', 'PLY', 'Tkinter'], year: 2022, category: 'innovative', featured: true, order: 12 },
    { title_en: 'Algorithm Visualization Desktop App', title_ar: 'تطبيق محاكاة الخوارزميات ونظرية الحوسبة', slug: 'algorithm-visualization', brief_en: 'Desktop application for visualizing and simulating algorithms step-by-step for educational purposes.', brief_ar: 'تطبيق سطح مكتب لتصور ومحاكاة الخوارزميات ونظرية الحوسبة خطوة بخطوة للأغراض التعليمية.', tech: ['.NET (C#)', 'WPF', 'C++'], year: 2023, category: 'desktop', featured: false, order: 13 },

    // AI & Data Analysis
    { title_en: 'Yaqeen AI — Halal/Haram Classifier', title_ar: 'نموذج "يقين" لتصنيف المنتجات الغذائية', slug: 'yaqeen-ai', brief_en: 'AI model to classify food products into Halal, Haram, or Doubtful based on ingredients.', brief_ar: 'نموذج ذكاء اصطناعي لتصنيف المنتجات الغذائية إلى حلال، حرام، أو مشبوه.', tech: ['Python', 'TensorFlow', 'NLP', 'Data Science'], year: 2024, category: 'ai', featured: true, order: 14 },
    { title_en: 'AI-Based Network Recovery Protocol', title_ar: 'بروتوكول تصحيح تقطعات الشبكة بالذكاء الاصطناعي', slug: 'ai-network-recovery', brief_en: 'AI-driven protocol for correcting network interruptions and predicting failures.', brief_ar: 'بروتوكول مدعوم بالذكاء الاصطناعي لتصحيح تقطعات الشبكة بناءً على الأوامر.', tech: ['Python', 'Machine Learning', 'Networking'], year: 2024, category: 'ai', featured: false, order: 15 },
    { title_en: 'Takween — Text to Image AI', title_ar: 'نموذج "تكوين" لتحويل النص إلى صور', slug: 'takween-ai', brief_en: 'Generative AI model for generating geometric shapes and images from text prompts.', brief_ar: 'نموذج ذكاء اصطناعي لتوليد الأشكال الهندسية والصور بناءً على الأوامر النصية.', tech: ['Python', 'PyTorch', 'Generative AI'], year: 2024, category: 'ai', featured: true, order: 16 },
    { title_en: 'YouTube Comments Dataset (100k+)', title_ar: 'جمع ومعالجة بيانات (100 ألف تعليق)', slug: 'youtube-dataset', brief_en: 'Collected and processed a massive dataset of 100,000 comments from YouTube news channels for NLP analysis.', brief_ar: 'جمع ومعالجة مجموعة بيانات ضخمة تحتوي على 100,000 تعليق من القنوات الإخبارية.', tech: ['Python', 'BeautifulSoup', 'Pandas', 'Data Scraping'], year: 2024, category: 'ai', featured: false, order: 17 },
    { title_en: 'Hebrew Handwriting Detection', title_ar: 'نموذج اكتشاف الكتابة اليدوية العبرية', slug: 'hebrew-handwriting-detection', brief_en: 'Computer vision model designed to detect and recognize handwritten Hebrew text.', brief_ar: 'نموذج رؤية حاسوبية لاكتشاف الكتابة اليدوية العبرية.', tech: ['Python', 'OpenCV', 'Deep Learning'], year: 2024, category: 'ai', featured: false, order: 18 },
    { title_en: 'AI Prompt Engineering CLI Tool', title_ar: 'أداة هندسة الأوامر (AI Prompt Engineering)', slug: 'prompt-engineering-cli', brief_en: 'Command-line tool to guide and optimize prompts for interacting with AI models.', brief_ar: 'أداة هندسة الأوامر لتوجيه وتحسين التخاطب مع نماذج الذكاء الاصطناعي.', tech: ['Python', 'CLI', 'LLMs'], year: 2024, category: 'ai', featured: true, order: 19 },
  ];

  // Seed covers are static assets bundled with the frontend (public/),
  // so store portable relative paths — never host-bound absolute URLs.
  // NOTE: no DELETE — seed must be idempotent (runs on every production boot).
  // Per-slug check below inserts only missing items, never touches admin content.
  for (const p of projects) {
    const coverImage = `/images/projects/${p.slug}.png`;
    const result = await db.query(
      `SELECT COUNT(*) AS cnt FROM projects WHERE slug = $1`, [p.slug]
    );
    if (Number(result.rows[0].cnt) === 0) {
      await db.query(
        `INSERT INTO projects (title_en, title_ar, slug, brief_en, brief_ar, role, tech_stack, year, category, featured, display_order, status, cover_image)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'published', $12)`,
        [p.title_en, p.title_ar, p.slug, p.brief_en, p.brief_ar, 'Solo Developer', JSON.stringify(p.tech), p.year, p.category, p.featured, p.order, coverImage]
      );
    }
  }

  // === CATEGORIES (must match slugs actually used by projects/blog) ===
  const categories = [
    { name_en: 'fullstack', name_ar: 'متكامل', type: 'project' },
    { name_en: 'ai', name_ar: 'ذكاء اصطناعي', type: 'project' },
    { name_en: 'mobile', name_ar: 'تطبيقات جوال', type: 'project' },
    { name_en: 'desktop', name_ar: 'سطح مكتب', type: 'project' },
    { name_en: 'innovative', name_ar: 'ابتكاري', type: 'project' },
    { name_en: 'backend', name_ar: 'واجهات خلفية', type: 'project' },
    { name_en: 'tool', name_ar: 'أدوات', type: 'project' },
    { name_en: 'other', name_ar: 'أخرى', type: 'project' },
    { name_en: 'other', name_ar: 'أخرى', type: 'blog' },
  ];

  // NOTE: no DELETE — idempotent per-item insert (categories has no UNIQUE key).
  for (const c of categories) {
    const exists = await db.query(
      `SELECT COUNT(*) AS cnt FROM categories WHERE name_en = $1 AND type = $2`,
      [c.name_en, c.type]
    );
    if (Number(exists.rows[0].cnt) === 0) {
      await db.query(
        `INSERT INTO categories (name_en, name_ar, type) VALUES ($1, $2, $3)`,
        [c.name_en, c.name_ar, c.type]
      );
    }
  }

  // === BLOG POSTS ===
  const blogPosts = [
    { 
      title_en: 'Building Scalable REST APIs with Node.js and Express', 
      title_ar: 'بناء REST APIs قابلة للتوسع باستخدام Node.js و Express', 
      slug: 'scalable-rest-apis-nodejs', 
      excerpt_en: 'A comprehensive guide to building production-ready REST APIs with middleware, validation, error handling, and security best practices.', 
      excerpt_ar: 'دليل شامل لبناء REST APIs جاهزة للإنتاج مع middleware والتحقق ومعالجة الأخطاء وأفضل ممارسات الأمان.', 
      tags: ['backend', 'Node.js', 'API'], 
      published: true,
      content_en: `## Introduction
When building backend services, scalability and maintainability are crucial. Node.js and Express provide a lightweight yet powerful foundation for REST APIs.

### Architecture Patterns
Using the **Controller-Service-Repository** pattern ensures your code remains decoupled. 
- **Controllers** handle HTTP requests.
- **Services** contain business logic.
- **Repositories** manage database interactions.

### Security Best Practices
Always implement rate limiting, CORS policies, and JWT validation. Never trust user input without sanitization.`,
      content_ar: `## مقدمة
عند بناء خدمات الواجهة الخلفية، تعتبر القابلية للتوسع وسهولة الصيانة من الأمور الحاسمة. يوفر Node.js و Express أساساً خفيفاً وقوياً لبناء واجهات برمجة التطبيقات (REST APIs).

### الأنماط الهندسية
استخدام نمط **Controller-Service-Repository** يضمن بقاء الكود الخاص بك غير متشابك.
- **وحدات التحكم (Controllers)** تتعامل مع طلبات HTTP.
- **الخدمات (Services)** تحتوي على المنطق البرمجي للأعمال.
- **المستودعات (Repositories)** تدير التفاعلات مع قاعدة البيانات.

### أفضل ممارسات الأمان
قم دائماً بتطبيق تقييد معدل الطلبات (Rate Limiting)، وسياسات CORS، والتحقق من صحة JWT. لا تثق أبداً بمدخلات المستخدم دون تعقيمها.`
    },
    { 
      title_en: 'Introduction to PostgreSQL for Backend Developers', 
      title_ar: 'مقدمة في PostgreSQL لمطوري الواجهات الخلفية', 
      slug: 'intro-postgresql-backend', 
      excerpt_en: 'Learn PostgreSQL fundamentals: indexing, query optimization, migrations, and best practices for backend applications.', 
      excerpt_ar: 'تعلم أساسيات PostgreSQL: الفهرسة، تحسين الاستعلامات، الترحيلات، وأفضل الممارسات لتطبيقات الباك اند.', 
      tags: ['database', 'PostgreSQL', 'backend'], 
      published: true,
      content_en: `## Why PostgreSQL?
PostgreSQL is the world's most advanced open-source relational database. It offers powerful features like JSONB support, advanced indexing, and complex joins.

### Indexing Strategies
Indexes are critical for read performance. Use **B-Tree** indexes for exact matches and ranges, and **GIN** indexes for JSONB or full-text search.

### Query Optimization
Always use the \`EXPLAIN ANALYZE\` command to understand how your queries are executed and identify bottlenecks.`,
      content_ar: `## لماذا PostgreSQL؟
تعد PostgreSQL قاعدة البيانات العلائقية مفتوحة المصدر الأكثر تقدماً في العالم. فهي توفر ميزات قوية مثل دعم JSONB، والفهرسة المتقدمة، والصلات المعقدة (Joins).

### استراتيجيات الفهرسة
الفهارس ضرورية لأداء القراءة. استخدم فهارس **B-Tree** للتطابق التام والنطاقات، وفهارس **GIN** للبحث في نصوص JSONB أو البحث النصي الكامل.

### تحسين الاستعلامات
استخدم دائماً أمر \`EXPLAIN ANALYZE\` لفهم كيفية تنفيذ استعلاماتك وتحديد نقاط الاختناق في الأداء.`
    },
    { 
      title_en: 'Docker for Development: A Practical Guide', 
      title_ar: 'Docker للتطوير: دليل عملي', 
      slug: 'docker-practical-guide', 
      excerpt_en: 'From zero to Docker: containerizing your applications, multi-stage builds, and Docker Compose for development workflows.', 
      excerpt_ar: 'من الصفر إلى Docker: حزم تطبيقاتك في حاويات، بناء متعدد المراحل، و Docker Compose لسير العمل التطويري.', 
      tags: ['docker', 'devops', 'deployment'], 
      published: false,
      content_en: `## Containerization Benefits
Docker ensures your application runs consistently across different environments, eliminating the "it works on my machine" problem.

### Dockerfile Best Practices
- **Multi-stage builds:** Reduce image size by separating the build environment from the runtime environment.
- **Use .dockerignore:** Prevent unnecessary files from bloating the image context.

### Docker Compose
Use \`docker-compose.yml\` to orchestrate multi-container applications (e.g., Node.js app + PostgreSQL database + Redis cache) easily.`,
      content_ar: `## فوائد الحاويات (Containerization)
يضمن Docker تشغيل تطبيقك بشكل متسق عبر بيئات مختلفة، مما يقضي على مشكلة "إنه يعمل على جهازي".

### أفضل ممارسات Dockerfile
- **البناء متعدد المراحل:** قلل من حجم الصورة عن طريق فصل بيئة البناء عن بيئة التشغيل.
- **استخدام .dockerignore:** امنع الملفات غير الضرورية من تضخيم سياق الصورة.

### Docker Compose
استخدم \`docker-compose.yml\` لتنسيق التطبيقات متعددة الحاويات (مثل: تطبيق Node.js + قاعدة بيانات PostgreSQL + تخزين مؤقت Redis) بسهولة.`
    },
    { 
      title_en: 'AI in Backend Systems: Practical Integration Guide', 
      title_ar: 'الذكاء الاصطناعي في الأنظمة الخلفية: دليل تكامل عملي', 
      slug: 'ai-backend-integration', 
      excerpt_en: 'How to integrate AI/ML models into your backend systems for intelligent features like recommendations and classification.', 
      excerpt_ar: 'كيف تدمج نماذج الذكاء الاصطناعي في أنظمتك الخلفية لميزات ذكية مثل التوصيات والتصنيف.', 
      tags: ['AI', 'ML', 'backend', 'Python'], 
      published: true,
      content_en: `## AI Integration Strategies
Adding Artificial Intelligence to your backend allows you to automate tasks and provide smart features like content recommendation.

### Calling LLM APIs
Integrating Large Language Models (like OpenAI or Groq) usually involves REST API calls. Ensure you handle latency by running these tasks asynchronously.

### RAG (Retrieval-Augmented Generation)
To give AI context about your domain, use RAG. Store your documents in a Vector Database (like Pinecone or pgvector), retrieve relevant chunks, and pass them to the LLM.`,
      content_ar: `## استراتيجيات دمج الذكاء الاصطناعي
تتيح لك إضافة الذكاء الاصطناعي إلى واجهتك الخلفية أتمتة المهام وتوفير ميزات ذكية مثل التوصية بالمحتوى.

### استدعاء واجهات برمجة تطبيقات LLM
يتضمن دمج النماذج اللغوية الكبيرة (مثل OpenAI أو Groq) عادةً استدعاءات REST API. تأكد من التعامل مع التأخير الزمني عن طريق تشغيل هذه المهام بشكل غير متزامن.

### التوليد المعزز بالاسترجاع (RAG)
لإعطاء سياق للذكاء الاصطناعي حول مجالك، استخدم RAG. قم بتخزين مستنداتك في قاعدة بيانات متجهة (مثل Pinecone أو pgvector)، واسترجع الأجزاء ذات الصلة، ومررها إلى النموذج اللغوي.`
    },
  ];

  // NOTE: no DELETE — idempotent per-slug insert, never touches admin posts.
  for (const post of blogPosts) {
    const exists = await db.query(
      `SELECT COUNT(*) AS cnt FROM blog_posts WHERE slug = $1`,
      [post.slug]
    );
    if (Number(exists.rows[0].cnt) === 0) {
      await db.query(
        `INSERT INTO blog_posts (title_en, title_ar, slug, excerpt_en, excerpt_ar, content_en, content_ar, cover_image, tags, published, published_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          post.title_en, post.title_ar, post.slug, post.excerpt_en, post.excerpt_ar,
          post.content_en, post.content_ar,
          `/images/blog/${post.slug}.svg`,
          JSON.stringify(post.tags),
          post.published,
          post.published ? new Date().toISOString() : null,
        ]
      );
    }
  }

  // === TESTIMONIALS ===
  const dummyTestimonials = [
    { name: 'أحمد صالح', position: 'مدير مشروع تقني', content: 'عمل رائع جداً واحترافية عالية في التعامل والتسليم في الوقت المحدد. أنصح بشدة بالعمل معه في المشاريع المعقدة.', rating: 5, status: 'approved' },
    { name: 'Sarah Jenkins', position: 'Product Manager', content: 'Tareq delivered exceptional backend architecture for our platform. The APIs are blazing fast and well documented.', rating: 5, status: 'approved' },
    { name: 'محمد الخالدي', position: 'مؤسس شركة ناشئة', content: 'تجربة ممتازة! تم بناء النظام الخلفي بالكامل باحترافية عالية، مع اهتمام كبير بتفاصيل الأمان وقابلية التوسع.', rating: 4, status: 'approved' }
  ];

  // NOTE: no DELETE — dummy testimonials seed only a fresh, empty table.
  // Otherwise every reboot would duplicate them and bury real user reviews.
  const tCount = await db.query(`SELECT COUNT(*) AS cnt FROM testimonials`);
  if (Number(tCount.rows[0].cnt) === 0) {
    for (const t of dummyTestimonials) {
      await db.query(
        `INSERT INTO testimonials (name, position, content, rating, status)
         VALUES ($1, $2, $3, $4, $5)`,
        [t.name, t.position, t.content, t.rating, t.status]
      );
    }
  }

  console.log('Seed completed — 1 admin, 30 skills, 19 projects, 4 blog posts, 3 testimonials');
};

if (require.main === module) {
  module.exports().then(() => process.exit(0));
}
