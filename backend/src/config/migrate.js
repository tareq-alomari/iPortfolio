const db = require('./database');

module.exports = async function migrate() {
  console.log('Running migrations...');
  try {
    await db.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await db.query(`CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'admin',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS projects (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      title_en VARCHAR(255) NOT NULL,
      title_ar VARCHAR(255) NOT NULL,
      slug VARCHAR(255) UNIQUE NOT NULL,
      description_en TEXT, description_ar TEXT,
      brief_en VARCHAR(500), brief_ar VARCHAR(500),
      role VARCHAR(100), tech_stack JSONB DEFAULT '[]',
      year INTEGER, timeline VARCHAR(100),
      github_url VARCHAR(500), live_url VARCHAR(500),
      featured BOOLEAN DEFAULT false,
      display_order INTEGER DEFAULT 0,
      category VARCHAR(50) DEFAULT 'backend',
      status VARCHAR(50) DEFAULT 'published',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS project_images (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
      url VARCHAR(500) NOT NULL, alt_text VARCHAR(255),
      display_order INTEGER DEFAULT 0
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS blog_posts (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      title_en VARCHAR(255) NOT NULL, title_ar VARCHAR(255) NOT NULL,
      slug VARCHAR(255) UNIQUE NOT NULL,
      excerpt_en TEXT, excerpt_ar TEXT,
      content_en TEXT, content_ar TEXT,
      cover_image VARCHAR(500), tags JSONB DEFAULT '[]',
      category VARCHAR(50) DEFAULT 'other',
      published BOOLEAN DEFAULT false, published_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS messages (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name VARCHAR(255) NOT NULL, email VARCHAR(255) NOT NULL,
      subject VARCHAR(500), message TEXT NOT NULL,
      is_read BOOLEAN DEFAULT false,
      replied BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS skills (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name VARCHAR(255) NOT NULL,
      name_ar VARCHAR(255),
      category VARCHAR(50) NOT NULL,
      proficiency INTEGER DEFAULT 3 CHECK (proficiency >= 1 AND proficiency <= 5),
      display_order INTEGER DEFAULT 0, icon VARCHAR(255)
    )`);
    try { await db.query('ALTER TABLE skills ADD COLUMN IF NOT EXISTS name_ar VARCHAR(255)'); } catch (e) { /* exists */ }
    try { await db.query('ALTER TABLE skills ADD CONSTRAINT IF NOT EXISTS skills_name_unique UNIQUE (name)'); } catch (e) { /* exists */ }
    try { await db.query('ALTER TABLE projects ADD COLUMN IF NOT EXISTS cover_image VARCHAR(500)'); } catch (e) { /* exists */ }

    await db.query(`CREATE TABLE IF NOT EXISTS settings (
      key VARCHAR(255) PRIMARY KEY,
      value JSONB NOT NULL
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS contact_log (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      ip_address VARCHAR(45),
      user_agent TEXT,
      message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS testimonials (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name VARCHAR(255) NOT NULL,
      position VARCHAR(255),
      content TEXT NOT NULL,
      rating INTEGER DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS categories (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name_en VARCHAR(255) NOT NULL,
      name_ar VARCHAR(255) NOT NULL,
      type VARCHAR(50) NOT NULL, -- 'project' or 'blog'
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS chat_sessions (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      visitor_id VARCHAR(255),
      status VARCHAR(50) DEFAULT 'active', -- active, closed, lead
      lead_email VARCHAR(255),
      lead_phone VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS chat_messages (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
      role VARCHAR(50) NOT NULL, -- 'user', 'assistant', 'system'
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    console.log('Tables created. Now seeding defaults...');

    await db.query(`INSERT INTO settings (key, value) VALUES
      ('site_title', '"\\u0637\\u0627\\u0631\\u0642 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a - \\u0645\\u0647\\u0646\\u062f\\u0633 \\u0628\\u0631\\u0645\\u062c\\u064a\\u0627\\u062a"'),
      ('site_description', '"\\u0645\\u0648\\u0642\\u0639 \\u0637\\u0627\\u0631\\u0642 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a \\u0627\\u0644\\u0634\\u062e\\u0635\\u064a"'),
      ('email', '"tareq@tareqalomari.dev"'),
      ('about_text_ar', '"أصمم وأبني أنظمة برمجية متينة وقابلة للتوسع. أركز على البنية النظيفة (Clean Architecture)، وتحسين الأداء، وحل المشكلات الهندسية المعقدة لتقديم حلول تقنية تتحمل أحمال العمل العالية."'),
      ('about_text_en', '"Architecting and building robust, scalable software systems. Focused on Clean Architecture, performance optimization, and solving complex engineering problems to deliver enterprise-grade solutions."')
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`);

    console.log('Migrations completed successfully');
  } catch (err) {
    console.error('Migration error:', err);
    if (require.main === module) process.exit(1);
    throw err;
  }
};

if (require.main === module) {
  module.exports().then(() => process.exit(0));
}
