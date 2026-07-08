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
    ('site_title', '"\\u0637\\u0627\\u0631\\u0642 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a - \\u0645\\u0647\\u0646\\u062f\\u0633 \\u0628\\u0631\\u0645\\u062c\\u064a\\u0627\\u062a"'),
    ('site_description', '"\\u0627\\u0644\\u0645\\u0648\\u0642\\u0639 \\u0627\\u0644\\u0634\\u062e\\u0635\\u064a \\u0644\\u0637\\u0627\\u0631\\u0642 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a"'),
    ('email', '"tareq.software.developer@gmail.com"'),
    ('phone', '"+967772420264"'),
    ('location', '"Yemen - Ibb City"'),
    ('about_text_ar', '"\\u0645\\u0647\\u0646\\u062f\\u0633 \\u0628\\u0631\\u0645\\u062c\\u064a\\u0627\\u062a \\u0645\\u062a\\u062e\\u0635\\u0635 \\u0641\\u064a \\u062a\\u0637\\u0648\\u064a\\u0631 \\u0627\\u0644\\u0648\\u0627\\u062c\\u0647\\u0627\\u062a \\u0627\\u0644\\u062e\\u0644\\u0641\\u064a\\u0629 \\u0648\\u0627\\u0644\\u0623\\u0646\\u0638\\u0645\\u0629\\u060c \\u0645\\u0624\\u0633\\u0633 \\u0645\\u062c\\u062a\\u0645\\u0639 \\u0641\\u0643\\u0631 \\u0628\\u0631\\u0645\\u062c\\u064a\\u060c \\u0648\\u0639\\u0636\\u0648 \\u0641\\u0631\\u064a\\u0642 DemoSoft. \\u0623\\u0633\\u0639\\u0649 \\u0644\\u062a\\u0637\\u0648\\u064a\\u0631 \\u062d\\u0644\\u0648\\u0644 \\u062a\\u0642\\u0646\\u064a\\u0629 \\u0642\\u0627\\u0628\\u0644\\u0629 \\u0644\\u0644\\u062a\\u0648\\u0633\\u0639 \\u0648\\u0639\\u0627\\u0644\\u064a\\u0629 \\u0627\\u0644\\u062c\\u0648\\u062f\\u0629"'),
    ('about_text_en', '"Backend software engineer, founder of Feker Programming Community, and DemoSoft team member. Passionate about building scalable, high-quality technical solutions with clean code and system integration with AI."')
  ON CONFLICT (key) DO NOTHING`);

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

  // === PROJECTS (19 original + 17 from CV = 36 total) ===
  const projects = [
    // === AI & INNOVATIVE ===
    { title_en: 'Smart Shopping Agent System', title_ar: 'نظام الوكيل الذكي للتسوق', slug: 'smart-shopping-agent', brief_en: 'AI-powered price comparison system across multiple e-commerce platforms with real-time data aggregation and smart recommendations.', brief_ar: 'نظام مقارنة أسعار ذكي عبر منصات تسوق متعددة مع تجميع بيانات فوري وتوصيات ذكية.', tech: ['Django', 'PostgreSQL', 'AI/ML', 'REST APIs'], year: 2024, category: 'ai', featured: true, order: 1 },
    { title_en: 'AI Travel Companion (Ya Hafathan)', title_ar: 'رفيق السفر الذكي (يا حافظًا)', slug: 'ai-travel-companion', brief_en: 'AI-powered travel assistant providing real-time guidance, safety tracking, and travel planning.', brief_ar: 'مساعد سفر ذكي يوفر إرشادات حية وتتبع سلامة وتخطيط للرحلات.', tech: ['Django', 'PostgreSQL', 'AI/ML', 'Maps API'], year: 2024, category: 'ai', featured: true, order: 2 },
    { title_en: 'Al-Mustashar AI Assistant', title_ar: 'المستشار — مساعد ذكي', slug: 'al-mustashar-ai', brief_en: 'Rule-based AI assistant for structured decision-making, diagnostics, and expert system consultation.', brief_ar: 'مساعد ذكي قائم على القواعد لاتخاذ القرارات المنظمة والتشخيص واستشارات النظم الخبيرة.', tech: ['Python', 'NLP', 'PostgreSQL'], year: 2023, category: 'ai', featured: false, order: 3 },
    { title_en: 'Face Recognition Attendance', title_ar: 'نظام حضور بالتعرف على الوجه', slug: 'face-attendance', brief_en: 'Automated attendance tracking using facial recognition with anti-spoofing and real-time verification.', brief_ar: 'تتبع حضور آلي بالتعرف على الوجه مع حماية من الانتحال وتحقق فوري.', tech: ['Python', 'OpenCV', 'TensorFlow', 'PostgreSQL'], year: 2023, category: 'ai', featured: false, order: 4 },
    { title_en: 'Yaqeen AI Model — Food Classification', title_ar: 'نموذج يقين — تصنيف المنتجات الغذائية', slug: 'yaqeen-ai-model', brief_en: 'AI model classifying food products into Halal, Haram, or Suspicious categories using deep learning and ingredient analysis.', brief_ar: 'نموذج ذكاء اصطناعي لتصنيف المنتجات الغذائية إلى حلال، حرام، أو مشبوه باستخدام التعلم العميق.', tech: ['Python', 'TensorFlow', 'NLP', 'Deep Learning'], year: 2024, category: 'ai', featured: true, order: 5 },
    { title_en: 'Tekwein — Text to Image Model', title_ar: 'تكوين — نموذج توليد الصور من النص', slug: 'tekwein-text-to-image', brief_en: 'AI model for generating geometric shapes from text descriptions using generative deep learning.', brief_ar: 'نموذج ذكاء اصطناعي لتوليد الأشكال الهندسية من الأوصاف النصية باستخدام التعلم التوليدي.', tech: ['Python', 'TensorFlow', 'GANs', 'Deep Learning'], year: 2024, category: 'ai', featured: false, order: 6 },
    { title_en: 'AI-Based Network Recovery Protocol', title_ar: 'بروتوكول تصحيح تقطعات الشبكة المدعوم بالذكاء الاصطناعي', slug: 'ai-network-recovery', brief_en: 'AI-driven protocol for detecting and recovering from network segmentation faults and connectivity issues.', brief_ar: 'بروتوكول مدعوم بالذكاء الاصطناعي لاكتشاف واستعادة أعطال تقطع الشبكة ومشاكل الاتصال.', tech: ['Python', 'AI/ML', 'Networking', 'Protocols'], year: 2024, category: 'ai', featured: false, order: 7 },
    { title_en: 'Hebrew Handwriting Detection Model', title_ar: 'نموذج اكتشاف الكتابة اليدوية العبرية', slug: 'hebrew-handwriting-detection', brief_en: 'Deep learning model for recognizing and digitizing Hebrew handwritten text from scanned documents.', brief_ar: 'نموذج تعلم عميق للتعرف على النصوص العبرية المكتوبة بخط اليد من المستندات الممسوحة ضوئياً.', tech: ['Python', 'TensorFlow', 'OCR', 'Computer Vision'], year: 2024, category: 'ai', featured: false, order: 8 },
    { title_en: 'AI Prompt Engineering CLI Tool', title_ar: 'أداة هندسة الأوامر للذكاء الاصطناعي', slug: 'ai-prompt-engineering-cli', brief_en: 'CLI tool for engineering, optimizing, and managing prompts for AI language models with templates and versioning.', brief_ar: 'أداة سطر أوامر لهندسة وتحسين وإدارة الأوامر الموجّهة لنماذج الذكاء الاصطناعي.', tech: ['Python', 'CLI', 'OpenAI API', 'NLP'], year: 2024, category: 'tool', featured: false, order: 9 },

    // === FULLSTACK ===
    { title_en: 'Feker Programming Community Platform', title_ar: 'منصة مجتمع فكر برمجي', slug: 'feker-community', brief_en: 'Community platform for Arab developers with forums, resources, mentorship, and collaborative learning environment.', brief_ar: 'منصة مجتمعية للمطورين العرب بمنتديات وموارد وإرشاد وبيئة تعلم تعاونية.', tech: ['Django', 'PostgreSQL', 'Redis', 'Docker'], year: 2024, category: 'fullstack', featured: true, order: 10 },
    { title_en: 'URL Shortener with QR & Analytics', title_ar: 'مختصر روابط مع QR وتحليلات', slug: 'url-shortener', brief_en: 'Full-featured URL shortener with QR code generation, click analytics, and link management dashboard.', brief_ar: 'مختصر روابط متكامل مع توليد QR وتحليلات النقرات ولوحة إدارة روابط.', tech: ['Node.js', 'Express', 'PostgreSQL', 'Redis'], year: 2024, category: 'fullstack', featured: true, order: 11 },
    { title_en: 'E-Commerce Website', title_ar: 'متجر إلكتروني متكامل', slug: 'ecommerce-website', brief_en: 'Full-featured e-commerce platform with cart, payment gateway, order tracking, and admin dashboard.', brief_ar: 'منصة تجارة إلكترونية كاملة مع سلة ودفع إلكتروني وتتبع طلبات ولوحة تحكم.', tech: ['Django', 'PostgreSQL', 'Bootstrap', 'JavaScript'], year: 2023, category: 'fullstack', featured: false, order: 12 },
    { title_en: 'Real-Time Chat Application', title_ar: 'تطبيق محادثة فورية', slug: 'realtime-chat', brief_en: 'WebSocket-based real-time messaging app with chat rooms, file sharing, and user presence detection.', brief_ar: 'تطبيق محادثة فورية مع غرف دردشة ومشاركة ملفات وكشف تواجد المستخدمين.', tech: ['Django', 'Channels', 'PostgreSQL', 'Redis'], year: 2023, category: 'fullstack', featured: false, order: 13 },
    { title_en: 'AI Tools Hub Platform', title_ar: 'منصة أدوات الذكاء الاصطناعي', slug: 'ai-tools-hub', brief_en: 'Centralized platform aggregating multiple AI tools and services with a unified interface and API gateway.', brief_ar: 'منصة مركزية تجمع عدة أدوات وخدمات ذكاء اصطناعي بواجهة موحّدة.', tech: ['Django', 'PostgreSQL', 'Docker', 'REST APIs'], year: 2024, category: 'fullstack', featured: false, order: 14 },

    // === BACKEND ===
    { title_en: 'Secure Authentication Service', title_ar: 'خدمة مصادقة آمنة', slug: 'secure-auth-service', brief_en: 'Production-ready authentication microservice with JWT, 2FA, OAuth, rate limiting, and session management.', brief_ar: 'خدمة مصادقة جاهزة للإنتاج مع JWT و 2FA و OAuth وتحديد معدل وإدارة الجلسات.', tech: ['Node.js', 'Express', 'PostgreSQL', 'JWT', 'Redis'], year: 2024, category: 'backend', featured: false, order: 15 },
    { title_en: 'Async Task Processor', title_ar: 'معالج مهام غير متزامن', slug: 'async-task-processor', brief_en: 'Distributed task queue with RabbitMQ for async processing, retries, and task scheduling.', brief_ar: 'قائمة مهام موزعة مع RabbitMQ لمعالجة غير متزامنة مع إعادة محاولة وجدولة.', tech: ['Python', 'RabbitMQ', 'PostgreSQL', 'Docker'], year: 2023, category: 'backend', featured: false, order: 16 },
    { title_en: 'RESTful API with Flask', title_ar: 'RESTful API بـ Flask', slug: 'flask-rest-api', brief_en: 'Production REST API built with Flask featuring JWT auth, Swagger docs, and comprehensive testing.', brief_ar: 'REST API إنتاجي بـ Flask مع JWT وتوثيق Swagger واختبارات شاملة.', tech: ['Flask', 'PostgreSQL', 'JWT', 'Swagger'], year: 2023, category: 'backend', featured: false, order: 17 },
    { title_en: 'Microservices with Docker Compose', title_ar: 'خدمات مصغرة مع Docker Compose', slug: 'microservices-docker', brief_en: 'Multi-service architecture with Docker Compose, API gateway, service discovery, and load balancing.', brief_ar: 'معمارية متعددة الخدمات مع Docker Compose وبوابة API واكتشاف الخدمات وموازنة أحمال.', tech: ['Docker', 'Django', 'Flask', 'Nginx', 'PostgreSQL'], year: 2023, category: 'backend', featured: false, order: 18 },

    // === PLATFORMS (NEW from CV) ===
    { title_en: 'Al-Hajjaji Real Estate Platform', title_ar: 'منصة الحجاجي العقارية', slug: 'al-hajjaji-real-estate', brief_en: 'Comprehensive real estate platform with property listings, search filters, agent management, and client inquiries.', brief_ar: 'منصة عقارية شاملة مع إعلانات عقارات وبحث متقدم وإدارة وكلاء واستفسارات العملاء.', tech: ['Django', 'PostgreSQL', 'Bootstrap', 'JavaScript'], year: 2024, category: 'fullstack', featured: true, order: 19 },
    { title_en: 'Malath Medical Clinic System', title_ar: 'نظام ملاذ للعيادات الطبية', slug: 'malath-medical-clinic', brief_en: 'Clinic management system with patient records, appointment scheduling, billing, and medical history tracking.', brief_ar: 'نظام إدارة عيادات طبية مع سجلات مرضى وجدولة مواعيد وفواتير وتاريخ طبي.', tech: ['Django', 'PostgreSQL', 'Bootstrap', 'JavaScript'], year: 2024, category: 'fullstack', featured: true, order: 20 },
    { title_en: 'Sunbul Coffee Trading Platform', title_ar: 'منصة سنبل لتجارة البن والقهوة', slug: 'sunbul-coffee-trading', brief_en: 'Coffee trading platform connecting growers, roasters, and buyers with inventory management and order tracking.', brief_ar: 'منصة تجارة قهوة تربط المزارعين والمحمّصين والمشترين مع إدارة مخزون وتتبع طلبات.', tech: ['Django', 'PostgreSQL', 'JavaScript', 'Stripe'], year: 2024, category: 'fullstack', featured: true, order: 21 },
    { title_en: 'Digital Magazine Marketing Platform', title_ar: 'منصة تسويق المجلات الرقمية', slug: 'digital-magazine-platform', brief_en: 'Digital magazine publishing and marketing platform with subscription management, analytics, and content delivery.', brief_ar: 'منصة نشر وتسويق مجلات رقمية مع إدارة اشتراكات وتحليلات وتوصيل محتوى.', tech: ['Django', 'PostgreSQL', 'Redis', 'Docker'], year: 2024, category: 'fullstack', featured: false, order: 22 },
    { title_en: 'Banking Management System', title_ar: 'نظام إدارة بنكي', slug: 'banking-management-system', brief_en: 'Desktop banking management system with account management, transactions, reporting, and audit trail.', brief_ar: 'نظام إدارة بنكي لسطح المكتب مع إدارة حسابات ومعاملات وتقارير وسجل تدقيق.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 23 },

    // === DESKTOP (Original) ===
    { title_en: 'Order Management System', title_ar: 'نظام إدارة الطلبات', slug: 'order-management', brief_en: 'Full-cycle order management with payment tracking, inventory, and customer management.', brief_ar: 'إدارة دورة الطلبات كاملة مع تتبع المدفوعات والمخزون وإدارة العملاء.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 24 },
    { title_en: 'Inventory Control & Billing System', title_ar: 'نظام مراقبة المخزون والفواتير', slug: 'inventory-billing', brief_en: 'Desktop-based inventory control with automated billing, stock alerts, and comprehensive reporting.', brief_ar: 'نظام مخزون سطح مكتب مع فواتير آلية وتنبيهات مخزون وتقارير شاملة.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 25 },
    { title_en: 'School Management System', title_ar: 'نظام إدارة مدرسي شامل', slug: 'school-management', brief_en: 'Comprehensive school management with student enrollment, staff tracking, grading, and timetable management.', brief_ar: 'نظام إدارة مدرسي شامل لتسجيل الطلاب وتتبع الموظفين والدرجات والجداول.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 26 },
    { title_en: 'Accounting & Financial Records', title_ar: 'نظام محاسبي وسجلات مالية', slug: 'accounting-system', brief_en: 'Double-entry accounting system with financial reports, invoice generation, and audit trail.', brief_ar: 'نظام محاسبي بالقيد المزدوج مع تقارير مالية وإصدار فواتير وسجل تدقيق.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 27 },
    { title_en: 'Restaurant Management System', title_ar: 'نظام إدارة مطاعم', slug: 'restaurant-management', brief_en: 'Complete restaurant management with POS system, order management, inventory, and staff scheduling.', brief_ar: 'نظام إدارة مطاعم كامل مع نقاط بيع وإدارة طلبات ومخزون وجدولة موظفين.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 28 },
    { title_en: 'Rental Management App', title_ar: 'تطبيق إدارة الإيجارات', slug: 'rental-management-app', brief_en: 'Desktop application for managing rental properties, tenants, lease agreements, and payment tracking.', brief_ar: 'تطبيق سطح مكتب لإدارة العقارات المؤجرة والمستأجرين وعقود الإيجار وتتبع المدفوعات.', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 29 },
    { title_en: 'Algorithm Visualization Desktop App', title_ar: 'تطبيق محاكاة الخوارزميات', slug: 'algorithm-visualization', brief_en: 'Desktop application for visualizing and simulating algorithms step-by-step for educational purposes.', brief_ar: 'تطبيق سطح مكتب لتصور ومحاكاة الخوارزميات خطوة بخطوة للأغراض التعليمية.', tech: ['.NET (C#)', 'WPF', 'C++'], year: 2023, category: 'desktop', featured: false, order: 30 },
    { title_en: 'Theory of Computation Simulator', title_ar: 'محاكي نظرية الحوسبة', slug: 'theory-of-computation-simulator', brief_en: 'Educational simulator for Turing machines, finite automata, and formal language concepts.', brief_ar: 'محاكي تعليمي لآلات تورنغ والأتمتة المحدودة ومفاهيم اللغات الشكلية.', tech: ['C++', 'Python', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 31 },

    // === MOBILE (NEW from CV) ===
    { title_en: 'Ratel App — Quran & Sunnah', title_ar: 'تطبيق رتّل — للقرآن والسنة', slug: 'ratel-app', brief_en: 'Mobile application for Quran recitation, memorization, Hadith library, and Islamic learning resources.', brief_ar: 'تطبيق جوال لتلاوة القرآن وحفظه ومكتبة أحاديث وموارد تعليم إسلامي.', tech: ['Flutter', 'Dart', 'Firebase', 'PostgreSQL'], year: 2024, category: 'mobile', featured: true, order: 32 },
    { title_en: 'AN Communication App — Local Network', title_ar: 'تطبيق AN — تواصل عبر الشبكة المحلية', slug: 'an-communication-app', brief_en: 'Local network communication app for seamless file sharing and messaging between PC and Android devices.', brief_ar: 'تطبيق تواصل عبر الشبكة المحلية لمشاركة الملفات والرسائل بين الكمبيوتر والأندرويد.', tech: ['C#', 'WPF', 'Android', 'WiFi', 'Socket'], year: 2023, category: 'mobile', featured: true, order: 33 },

    // === INNOVATIVE ===
    { title_en: 'Arabic Programming Language (Yemen)', title_ar: 'لغة برمجة عربية (يمنية)', slug: 'arabic-programming-language', brief_en: 'Educational programming language with full Arabic syntax, including an IDE, for beginners to learn programming concepts.', brief_ar: 'لغة برمجة تعليمية بصياغة عربية كاملة مع بيئة تطوير متكاملة للمبتدئين.', tech: ['Python', 'PLY', 'Tkinter'], year: 2022, category: 'innovative', featured: true, order: 34 },
    { title_en: 'WiFi Connectivity Tool for Mobile Developers', title_ar: 'أداة اتصال لاسلكي لمطوري الموبايل', slug: 'wifi-connectivity-tool', brief_en: 'Software tool to simplify wireless communication between laptops and Android devices over WiFi for mobile developers.', brief_ar: 'أداة برمجية لتسهيل الاتصال اللاسلكي بين اللابتوب وأجهزة الأندرويد عبر WiFi لمطوري الموبايل.', tech: ['C#', 'WPF', 'Android', 'WiFi', 'Socket'], year: 2023, category: 'tool', featured: false, order: 35 },
    { title_en: 'Code Generator Tool', title_ar: 'أداة توليد أكواد برمجية', slug: 'code-generator', brief_en: 'Template-based code generator producing boilerplate for Django models, views, serializers, and admin config.', brief_ar: 'مولد أكواد قالبي لإنتاج النماذج والمشاهدات والمسلسلات وإعدادات المشرف في Django.', tech: ['Python', 'Jinja2', 'Django'], year: 2023, category: 'tool', featured: false, order: 36 },

    // === AI & DATA (NEW from CV) ===
    { title_en: 'Yaqeen AI — Halal/Haram Classifier', title_ar: 'نموذج يقين لتصنيف المنتجات', slug: 'yaqeen-ai', brief_en: 'AI model to classify food products into Halal, Haram, or Doubtful based on ingredients.', brief_ar: 'نموذج ذكاء اصطناعي لتصنيف المنتجات الغذائية إلى حلال، حرام، أو مشبوه.', tech: ['Python', 'TensorFlow', 'NLP', 'Data Science'], year: 2024, category: 'innovative', featured: true, order: 37 },
    { title_en: 'AI-Based Network Recovery Protocol', title_ar: 'بروتوكول تصحيح تقطعات الشبكة بالذكاء الاصطناعي', slug: 'ai-network-recovery', brief_en: 'AI-driven protocol for correcting network interruptions and predicting failures.', brief_ar: 'بروتوكول مدعوم بالذكاء الاصطناعي لتصحيح تقطعات الشبكة بناءً على الأوامر.', tech: ['Python', 'Machine Learning', 'Networking'], year: 2024, category: 'innovative', featured: false, order: 38 },
    { title_en: 'Takween — Text to Image AI', title_ar: 'نموذج تكوين لتوليد الأشكال', slug: 'takween-ai', brief_en: 'Generative AI model for generating geometric shapes and images from text prompts.', brief_ar: 'نموذج ذكاء اصطناعي لتوليد الأشكال الهندسية والصور بناءً على الأوامر النصية.', tech: ['Python', 'PyTorch', 'Generative AI'], year: 2024, category: 'innovative', featured: true, order: 39 },
    { title_en: 'YouTube Comments Dataset (100k+)', title_ar: 'مجموعة بيانات تعليقات يوتيوب', slug: 'youtube-dataset', brief_en: 'Collected and processed a massive dataset of 100,000 comments from YouTube news channels for NLP analysis.', brief_ar: 'جمع ومعالجة مجموعة بيانات ضخمة تحتوي على 100,000 تعليق من القنوات الإخبارية.', tech: ['Python', 'BeautifulSoup', 'Pandas', 'Data Scraping'], year: 2024, category: 'tool', featured: false, order: 40 },
    { title_en: 'Hebrew Handwriting Detection', title_ar: 'نموذج اكتشاف الكتابة العبرية', slug: 'hebrew-handwriting-detection', brief_en: 'Computer vision model designed to detect and recognize handwritten Hebrew text.', brief_ar: 'نموذج رؤية حاسوبية لاكتشاف الكتابة اليدوية العبرية.', tech: ['Python', 'OpenCV', 'Deep Learning'], year: 2024, category: 'innovative', featured: false, order: 41 },
    { title_en: 'AI Prompt Engineering CLI Tool', title_ar: 'أداة هندسة الأوامر للذكاء الاصطناعي', slug: 'prompt-engineering-cli', brief_en: 'Command-line tool to guide and optimize prompts for interacting with AI models.', brief_ar: 'أداة هندسة الأوامر لتوجيه وتحسين التخاطب مع نماذج الذكاء الاصطناعي.', tech: ['Python', 'CLI', 'LLMs'], year: 2024, category: 'tool', featured: true, order: 42 },
  ];

  for (const p of projects) {
    await db.query(
      `INSERT INTO projects (title_en, title_ar, slug, brief_en, brief_ar, role, tech_stack, year, category, featured, display_order, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'published') ON CONFLICT (slug) DO NOTHING`,
      [p.title_en, p.title_ar, p.slug, p.brief_en, p.brief_ar, 'Solo Developer', JSON.stringify(p.tech), p.year, p.category, p.featured, p.order]
    );
  }

  // === BLOG POSTS ===
  const blogPosts = [
    { title_en: 'Building Scalable REST APIs with Node.js and Express', title_ar: 'بناء REST APIs قابلة للتوسع باستخدام Node.js و Express', slug: 'scalable-rest-apis-nodejs', excerpt_en: 'A comprehensive guide to building production-ready REST APIs with middleware, validation, error handling, and security best practices.', excerpt_ar: 'دليل شامل لبناء REST APIs جاهزة للإنتاج مع middleware والتحقق ومعالجة الأخطاء وأفضل ممارسات الأمان.', tags: ['backend', 'Node.js', 'API'], published: true },
    { title_en: 'Introduction to PostgreSQL for Backend Developers', title_ar: 'مقدمة في PostgreSQL لمطوري الواجهات الخلفية', slug: 'intro-postgresql-backend', excerpt_en: 'Learn PostgreSQL fundamentals: indexing, query optimization, migrations, and best practices for backend applications.', excerpt_ar: 'تعلم أساسيات PostgreSQL: الفهرسة، تحسين الاستعلامات، الترحيلات، وأفضل الممارسات لتطبيقات الباك اند.', tags: ['database', 'PostgreSQL', 'backend'], published: true },
    { title_en: 'Docker for Development: A Practical Guide', title_ar: 'Docker للتطوير: دليل عملي', slug: 'docker-practical-guide', excerpt_en: 'From zero to Docker: containerizing your applications, multi-stage builds, and Docker Compose for development workflows.', excerpt_ar: 'من الصفر إلى Docker: حزم تطبيقاتك في حاويات، بناء متعدد المراحل، و Docker Compose لسير العمل التطويري.', tags: ['docker', 'devops', 'deployment'], published: false },
    { title_en: 'AI in Backend Systems: Practical Integration Guide', title_ar: 'الذكاء الاصطناعي في الأنظمة الخلفية: دليل تكامل عملي', slug: 'ai-backend-integration', excerpt_en: 'How to integrate AI/ML models into your backend systems for intelligent features like recommendations and classification.', excerpt_ar: 'كيف تدمج نماذج الذكاء الاصطناعي في أنظمتك الخلفية لميزات ذكية مثل التوصيات والتصنيف.', tags: ['AI', 'ML', 'backend', 'Python'], published: true },
  ];

  for (const post of blogPosts) {
    await db.query(
      `INSERT INTO blog_posts (title_en, title_ar, slug, excerpt_en, excerpt_ar, content_en, content_ar, tags, published, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (slug) DO NOTHING`,
      [
        post.title_en, post.title_ar, post.slug, post.excerpt_en, post.excerpt_ar,
        post.excerpt_en, post.excerpt_ar,
        JSON.stringify(post.tags),
        post.published,
        post.published ? new Date().toISOString() : null,
      ]
    );
  }

  console.log('Seed completed — 1 admin, 30 skills, 36 projects, 4 blog posts');
};

if (require.main === module) {
  module.exports().then(() => process.exit(0));
}
