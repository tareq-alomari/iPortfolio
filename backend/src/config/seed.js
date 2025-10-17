const db = require('./database');
const bcrypt = require('bcryptjs');

module.exports = async function seed() {
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('admin123', 10);
  await db.query(
    `INSERT INTO users (email, password_hash, name, role)
     VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
    ['admin@tareqalomari.dev', passwordHash, 'Tareq Al-Omari', 'admin']
  );

  const skills = [
    { name: '.NET (C#)', category: 'language', proficiency: 4, order: 1 },
    { name: 'Django (Python)', category: 'language', proficiency: 4, order: 2 },
    { name: 'Node.js + Express', category: 'language', proficiency: 4, order: 3 },
    { name: 'React', category: 'language', proficiency: 3, order: 4 },
    { name: 'PostgreSQL', category: 'database', proficiency: 4, order: 5 },
    { name: 'MongoDB', category: 'database', proficiency: 3, order: 6 },
    { name: 'Docker', category: 'devops', proficiency: 3, order: 7 },
    { name: 'Git / GitHub', category: 'devops', proficiency: 4, order: 8 },
    { name: 'Azure', category: 'devops', proficiency: 3, order: 9 },
    { name: 'AWS', category: 'devops', proficiency: 2, order: 10 },
    { name: 'Flask', category: 'language', proficiency: 3, order: 11 },
    { name: 'WPF (C#)', category: 'language', proficiency: 3, order: 12 },
    { name: 'AI / ML', category: 'ai', proficiency: 3, order: 13 },
    { name: 'TensorFlow', category: 'ai', proficiency: 2, order: 14 },
    { name: 'Pandas', category: 'tool', proficiency: 3, order: 15 },
    { name: 'Nginx', category: 'devops', proficiency: 3, order: 16 },
    { name: 'Redis', category: 'database', proficiency: 2, order: 17 },
    { name: 'RabbitMQ', category: 'tool', proficiency: 2, order: 18 },
    { name: 'C++', category: 'language', proficiency: 3, order: 19 },
    { name: 'NoSQL', category: 'database', proficiency: 3, order: 20 },
  ];

  for (const skill of skills) {
    await db.query(
      `INSERT INTO skills (name, category, proficiency, display_order)
       VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      [skill.name, skill.category, skill.proficiency, skill.order]
    );
  }

  const projects = [
    { title_en: 'Smart Shopping Agent System', title_ar: 'نظام الوكيل الذكي للتسوق', slug: 'smart-shopping-agent', brief_en: 'AI-powered price comparison system across multiple e-commerce platforms', brief_ar: 'نظام مقارنة أسعار ذكي عبر منصات متعددة', tech: ['Django', 'PostgreSQL', 'AI/ML', 'REST APIs'], year: 2024, category: 'ai', featured: true, order: 1 },
    { title_en: 'AI Travel Companion (Ya Hafathan)', title_ar: 'رفيق السفر الذكي (يا حافظًا)', slug: 'ai-travel-companion', brief_en: 'AI-powered travel assistant providing real-time guidance and safety tracking', brief_ar: 'مساعد سفر ذكي يوفر إرشادات حية وتتبع سلامة', tech: ['Django', 'PostgreSQL', 'AI/ML', 'Maps API'], year: 2024, category: 'ai', featured: true, order: 2 },
    { title_en: 'Feker Programming Community Platform', title_ar: 'منصة مجتمع فكر برمجي', slug: 'feker-community', brief_en: 'Community platform for Arab developers with forums, resources, and mentorship', brief_ar: 'منصة مجتمعية للمطورين العرب بمنتديات وموارد وإرشاد', tech: ['Django', 'PostgreSQL', 'Redis', 'Docker'], year: 2024, category: 'fullstack', featured: true, order: 3 },
    { title_en: 'URL Shortener with QR & Analytics', title_ar: 'مختصر روابط مع QR وتحليلات', slug: 'url-shortener', brief_en: 'Full-featured URL shortener with QR code generation and click analytics', brief_ar: 'مختصر روابط متكامل مع توليد QR وتحليلات النقرات', tech: ['Node.js', 'Express', 'PostgreSQL', 'Redis'], year: 2024, category: 'fullstack', featured: true, order: 4 },
    { title_en: 'Secure Authentication Service', title_ar: 'خدمة مصادقة آمنة', slug: 'secure-auth-service', brief_en: 'Production-ready authentication microservice with JWT, 2FA, and OAuth', brief_ar: 'خدمة مصادقة جاهزة للإنتاج مع JWT و 2FA و OAuth', tech: ['Node.js', 'Express', 'PostgreSQL', 'JWT', 'Redis'], year: 2024, category: 'backend', featured: false, order: 5 },
    { title_en: 'Order Management System', title_ar: 'نظام إدارة الطلبات', slug: 'order-management', brief_en: 'Full-cycle order management with payment tracking and inventory', brief_ar: 'إدارة دورة الطلبات كاملة مع تتبع المدفوعات والمخزون', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 6 },
    { title_en: 'Inventory Control & Billing System', title_ar: 'نظام مراقبة المخزون والفواتير', slug: 'inventory-billing', brief_en: 'Desktop-based inventory control with automated billing and reporting', brief_ar: 'نظام مخزون سطح مكتب مع فواتير آلية وتقارير', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 7 },
    { title_en: 'School Management System', title_ar: 'نظام إدارة مدرسي', slug: 'school-management', brief_en: 'Comprehensive school management system with student/staff tracking', brief_ar: 'نظام إدارة مدرسي شامل لتتبع الطلاب والموظفين', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 8 },
    { title_en: 'Accounting & Financial Records', title_ar: 'نظام محاسبي وسجلات مالية', slug: 'accounting-system', brief_en: 'Double-entry accounting system with financial reports and audit trail', brief_ar: 'نظام محاسبي بالقيد المزدوج مع تقارير مالية وسجل تدقيق', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 9 },
    { title_en: 'E-Commerce Website', title_ar: 'متجر إلكتروني', slug: 'ecommerce-website', brief_en: 'Full-featured e-commerce platform with cart, payment, and admin panel', brief_ar: 'منصة تجارة إلكترونية كاملة مع سلة ودفع ولوحة تحكم', tech: ['Django', 'PostgreSQL', 'Bootstrap', 'JavaScript'], year: 2023, category: 'fullstack', featured: false, order: 10 },
    { title_en: 'Real-Time Chat Application', title_ar: 'تطبيق محادثة فورية', slug: 'realtime-chat', brief_en: 'WebSocket-based real-time messaging app with rooms and file sharing', brief_ar: 'تطبيق محادثة فورية بلغة وWebSocket مع غرف ومشاركة ملفات', tech: ['Django', 'Channels', 'PostgreSQL', 'Redis'], year: 2023, category: 'fullstack', featured: false, order: 11 },
    { title_en: 'Face Recognition Attendance', title_ar: 'نظام حضور بالتعرف على الوجه', slug: 'face-attendance', brief_en: 'Automated attendance tracking using facial recognition with anti-spoofing', brief_ar: 'تتبع حضور آلي بالتعرف على الوجه مع حماية من الانتحال', tech: ['Python', 'OpenCV', 'TensorFlow', 'PostgreSQL'], year: 2023, category: 'ai', featured: false, order: 12 },
    { title_en: 'Restaurant Management System', title_ar: 'نظام إدارة مطاعم', slug: 'restaurant-management', brief_en: 'Complete restaurant management with POS, orders, and inventory', brief_ar: 'نظام إدارة مطاعم كامل مع نقاط بيع وطلبات ومخزون', tech: ['.NET (C#)', 'PostgreSQL', 'WPF'], year: 2023, category: 'desktop', featured: false, order: 13 },
    { title_en: 'Async Task Processor', title_ar: 'معالج مهام غير متزامن', slug: 'async-task-processor', brief_en: 'Distributed task queue with RabbitMQ for async processing and retries', brief_ar: 'قائمة مهام موزعة بلغة وRabbitMQ لمعالجة غير متزامنة مع إعادة محاولة', tech: ['Python', 'RabbitMQ', 'PostgreSQL', 'Docker'], year: 2023, category: 'backend', featured: false, order: 14 },
    { title_en: 'RESTful API with Flask', title_ar: 'RESTful API بـ Flask', slug: 'flask-rest-api', brief_en: 'Production REST API built with Flask featuring JWT auth and Swagger docs', brief_ar: 'REST API إنتاجي بـ Flask مع JWT وتوثيق Swagger', tech: ['Flask', 'PostgreSQL', 'JWT', 'Swagger'], year: 2023, category: 'backend', featured: false, order: 15 },
    { title_en: 'Microservices with Docker Compose', title_ar: 'خدمات مصغرة مع Docker Compose', slug: 'microservices-docker', brief_en: 'Multi-service architecture with Docker Compose, API gateway, and service discovery', brief_ar: 'معمارية متعددة الخدمات مع Docker Compose وبوابة API واكتشاف الخدمات', tech: ['Docker', 'Django', 'Flask', 'Nginx', 'PostgreSQL'], year: 2023, category: 'backend', featured: false, order: 16 },
    { title_en: 'Al-Mustashar AI Assistant', title_ar: 'المستشار — مساعد ذكي', slug: 'al-mustashar-ai', brief_en: 'Rule-based AI assistant for structured decision-making and diagnostics', brief_ar: 'مساعد ذكي قائم على القواعد لاتخاذ القرارات المنظمة والتشخيص', tech: ['Python', 'NLP', 'PostgreSQL'], year: 2023, category: 'ai', featured: false, order: 17 },
    { title_en: 'Code Generator Tool', title_ar: 'أداة توليد أكواد', slug: 'code-generator', brief_en: 'Template-based code generator producing boilerplate for models, views, and serializers', brief_ar: 'مولد أكواد قالب لإنتاج النماذج والمشاهدات والتسلسلات', tech: ['Python', 'Jinja2', 'Django'], year: 2023, category: 'tool', featured: false, order: 18 },
    { title_en: 'Arabic Programming Language (Yemen)', title_ar: 'لغة برمجة عربية (يمنية)', slug: 'arabic-programming-language', brief_en: 'Educational programming language with Arabic syntax for beginners', brief_ar: 'لغة برمجة تعليمية بصياغة عربية للمبتدئين', tech: ['Python', 'PLY'], year: 2022, category: 'innovative', featured: true, order: 19 },
  ];

  for (const p of projects) {
    await db.query(
      `INSERT INTO projects (title_en, title_ar, slug, brief_en, brief_ar, role, tech_stack, year, category, featured, display_order, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'published') ON CONFLICT (slug) DO NOTHING`,
      [p.title_en, p.title_ar, p.slug, p.brief_en, p.brief_ar, 'Solo Developer', JSON.stringify(p.tech), p.year, p.category, p.featured, p.order]
    );
  }

  console.log('Seeding completed — 1 admin, 20 skills, 19 projects');
};

if (require.main === module) {
  module.exports().then(() => process.exit(0));
}

