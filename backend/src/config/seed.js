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
    ('email', '"tareq.software.devloper@gmail.com"'),
    ('phone', '"+967772420264 / +967715299909"'),
    ('location', '"Yemen - Ibb City"'),
    ('about_text_ar', '"مهندس برمجيات متخصص في برمجة الواجهات الخلفية لتطبيقات الويب والأنظمة، يسعى لتطوير حلول تقنية قابلة للتوسع وعالية الجودة وفق أفضل ممارسات هندسة البرمجيات (تحليل وتصميم النظم، كتابة الكود النظيف)، مع دمج تقنيات الذكاء الاصطناعي في المشاريع التقنية."'),
    ('about_text_en', '"Software Engineer specialized in Backend development for web applications and systems, striving to develop scalable and high-quality technical solutions according to best software engineering practices (system analysis and design, writing clean code), with the integration of AI technologies into technical projects."')
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;`);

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

  await db.query('DELETE FROM projects');
  for (const p of projects) {
    await db.query(
      `INSERT INTO projects (title_en, title_ar, slug, brief_en, brief_ar, role, tech_stack, year, category, featured, display_order, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'published') ON CONFLICT (slug) DO NOTHING`,
      [p.title_en, p.title_ar, p.slug, p.brief_en, p.brief_ar, 'Solo Developer', JSON.stringify(p.tech), p.year, p.category, p.featured, p.order]
    );
  }

  // === BLOG POSTS ===
  const dummyEn = `## Overview
In the rapidly evolving world of software engineering, understanding the core concepts and best practices is essential. This article dives deep into the architecture, implementation, and optimization techniques that every professional developer should master.

### Key Concepts
1. **Clean Architecture**: Decoupling your business logic from external frameworks to ensure your codebase is highly maintainable and testable.
2. **Performance Optimization**: Utilizing advanced caching mechanisms, database indexing, and asynchronous processing to reduce latency and handle high throughput.
3. **Security First**: Implementing strict authentication, rate limiting, and data validation to safeguard your system against modern vulnerabilities.

### Conclusion
By adopting these enterprise-level standards, teams can deploy robust systems that scale seamlessly. Keep experimenting, measure your performance metrics, and always strive for code excellence.`;

  const dummyAr = `## نظرة عامة
في عالم هندسة البرمجيات سريع التطور، يعد فهم المفاهيم الأساسية وأفضل الممارسات أمراً بالغ الأهمية. يتعمق هذا المقال في تفاصيل البنية الهندسية، وآليات التنفيذ، وتقنيات تحسين الأداء التي يجب على كل مطور محترف إتقانها.

### المفاهيم الأساسية
1. **البنية النظيفة (Clean Architecture)**: فصل المنطق البرمجي الأساسي عن أطر العمل الخارجية لضمان سهولة الصيانة وقابلية الاختبار.
2. **تحسين الأداء**: استخدام آليات التخزين المؤقت (Caching) المتقدمة، وفهرسة قواعد البيانات، والمعالجة غير المتزامنة لتقليل التأخير الزمني وتحمل الضغط العالي.
3. **الأمان أولاً**: تطبيق أنظمة مصادقة صارمة، وتقييد معدل الطلبات (Rate Limiting)، والتحقق من صحة البيانات لحماية نظامك من الثغرات الحديثة.

### الخلاصة
من خلال تبني هذه المعايير المؤسسية، يمكن للفرق البرمجية نشر أنظمة قوية تتوسع بسلاسة. استمر في التجربة، وقم بقياس مقاييس الأداء الخاصة بك، واسعَ دائماً للتميز البرمجي.`;

  const blogPosts = [
    { title_en: 'Building Scalable REST APIs with Node.js and Express', title_ar: 'بناء REST APIs قابلة للتوسع باستخدام Node.js و Express', slug: 'scalable-rest-apis-nodejs', excerpt_en: 'A comprehensive guide to building production-ready REST APIs with middleware, validation, error handling, and security best practices.', excerpt_ar: 'دليل شامل لبناء REST APIs جاهزة للإنتاج مع middleware والتحقق ومعالجة الأخطاء وأفضل ممارسات الأمان.', tags: ['backend', 'Node.js', 'API'], published: true },
    { title_en: 'Introduction to PostgreSQL for Backend Developers', title_ar: 'مقدمة في PostgreSQL لمطوري الواجهات الخلفية', slug: 'intro-postgresql-backend', excerpt_en: 'Learn PostgreSQL fundamentals: indexing, query optimization, migrations, and best practices for backend applications.', excerpt_ar: 'تعلم أساسيات PostgreSQL: الفهرسة، تحسين الاستعلامات، الترحيلات، وأفضل الممارسات لتطبيقات الباك اند.', tags: ['database', 'PostgreSQL', 'backend'], published: true },
    { title_en: 'Docker for Development: A Practical Guide', title_ar: 'Docker للتطوير: دليل عملي', slug: 'docker-practical-guide', excerpt_en: 'From zero to Docker: containerizing your applications, multi-stage builds, and Docker Compose for development workflows.', excerpt_ar: 'من الصفر إلى Docker: حزم تطبيقاتك في حاويات، بناء متعدد المراحل، و Docker Compose لسير العمل التطويري.', tags: ['docker', 'devops', 'deployment'], published: false },
    { title_en: 'AI in Backend Systems: Practical Integration Guide', title_ar: 'الذكاء الاصطناعي في الأنظمة الخلفية: دليل تكامل عملي', slug: 'ai-backend-integration', excerpt_en: 'How to integrate AI/ML models into your backend systems for intelligent features like recommendations and classification.', excerpt_ar: 'كيف تدمج نماذج الذكاء الاصطناعي في أنظمتك الخلفية لميزات ذكية مثل التوصيات والتصنيف.', tags: ['AI', 'ML', 'backend', 'Python'], published: true },
  ];

  await db.query('DELETE FROM blog_posts');
  for (const post of blogPosts) {
    await db.query(
      `INSERT INTO blog_posts (title_en, title_ar, slug, excerpt_en, excerpt_ar, content_en, content_ar, tags, published, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        post.title_en, post.title_ar, post.slug, post.excerpt_en, post.excerpt_ar,
        dummyEn, dummyAr,
        JSON.stringify(post.tags),
        post.published,
        post.published ? new Date().toISOString() : null,
      ]
    );
  }

  console.log('Seed completed — 1 admin, 30 skills, 19 projects, 4 blog posts');
};

if (require.main === module) {
  module.exports().then(() => process.exit(0));
}
