const db = require('./database');

module.exports = async function migrate() {
  console.log('Running migrations...');
  try {
    // SQLite does not need uuid-ossp extension

    await db.query(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      title_en TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description_en TEXT, description_ar TEXT,
      brief_en TEXT, brief_ar TEXT,
      role TEXT, tech_stack TEXT DEFAULT '[]',
      year INTEGER, timeline TEXT,
      github_url TEXT, live_url TEXT,
      featured INTEGER DEFAULT 0,
      display_order INTEGER DEFAULT 0,
      category TEXT DEFAULT 'backend',
      status TEXT DEFAULT 'published',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS project_images (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
      url TEXT NOT NULL, alt_text TEXT,
      display_order INTEGER DEFAULT 0
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS blog_posts (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      title_en TEXT NOT NULL, title_ar TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      excerpt_en TEXT, excerpt_ar TEXT,
      content_en TEXT, content_ar TEXT,
      cover_image TEXT, tags TEXT DEFAULT '[]',
      category TEXT DEFAULT 'other',
      published INTEGER DEFAULT 0, published_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      name TEXT NOT NULL, email TEXT NOT NULL,
      subject TEXT, message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      replied INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      name TEXT NOT NULL,
      name_ar TEXT,
      category TEXT NOT NULL,
      proficiency INTEGER DEFAULT 3 CHECK (proficiency >= 1 AND proficiency <= 5),
      display_order INTEGER DEFAULT 0, icon TEXT
    )`);
    try { await db.query('ALTER TABLE skills ADD COLUMN name_ar TEXT'); } catch (e) { /* exists */ }
    try { await db.query('CREATE UNIQUE INDEX skills_name_unique ON skills(name)'); } catch (e) { /* exists */ }
    try { await db.query('ALTER TABLE projects ADD COLUMN cover_image TEXT'); } catch (e) { /* exists */ }

    await db.query(`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS contact_log (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      ip_address TEXT,
      user_agent TEXT,
      message_id TEXT REFERENCES messages(id) ON DELETE SET NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      name TEXT NOT NULL,
      position TEXT,
      content TEXT NOT NULL,
      rating INTEGER DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      name_en TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      type TEXT NOT NULL, -- 'project' or 'blog'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      visitor_id TEXT,
      status TEXT DEFAULT 'active', -- active, closed, lead
      lead_email TEXT,
      lead_phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.query(`CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      session_id TEXT REFERENCES chat_sessions(id) ON DELETE CASCADE,
      role TEXT NOT NULL, -- 'user', 'assistant', 'system'
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // First-party pageview analytics (privacy-friendly: hashed visitor id, 90-day retention)
    await db.query(`CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      path TEXT NOT NULL,
      referrer_host TEXT DEFAULT '',
      browser TEXT DEFAULT '',
      os TEXT DEFAULT '',
      device TEXT DEFAULT 'desktop', -- 'desktop' or 'mobile'
      lang TEXT DEFAULT '',
      visitor_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events(created_at)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_analytics_path ON analytics_events(path)`);
    // Hot read paths: homepage lists, detail slugs, chat history, inbox.
    await db.query(`CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured, status)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_blog_published ON blog_posts(published, published_at)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts(slug)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_testimonials_status ON testimonials(status, created_at)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, created_at)`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(is_read)`);

    // Backfill (one-time effect, idempotent): rows seeded before blog covers
    // existed carry cover_image=NULL and the idempotent seed never revisits
    // them — leaving production articles permanently imageless. Only NULL rows
    // are touched, so admin-set covers are never overwritten.
    await db.query(
      `UPDATE blog_posts SET cover_image = '/images/blog/' || slug || '.svg' WHERE cover_image IS NULL`
    );

    console.log('Tables created. Now seeding defaults...');

    await db.query(`INSERT INTO settings (key, value) VALUES
      ('site_title', '"\\u0637\\u0627\\u0631\\u0642 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a - \\u0645\\u0647\\u0646\\u062f\\u0633 \\u0628\\u0631\\u0645\\u062c\\u064a\\u0627\\u062a"'),
      ('site_description', '"\\u0645\\u0648\\u0642\\u0639 \\u0637\\u0627\\u0631\\u0642 \\u0627\\u0644\\u0639\\u0645\\u0631\\u064a \\u0627\\u0644\\u0634\\u062e\\u0635\\u064a"'),
      ('email', '"tareq@tareqalomari.dev"'),
      ('about_text_ar', '"أصمم وأبني أنظمة برمجية متينة وقابلة للتوسع. أركز على البنية النظيفة (Clean Architecture)، وتحسين الأداء، وحل المشكلات الهندسية المعقدة لتقديم حلول تقنية تتحمل أحمال العمل العالية."'),
      ('about_text_en', '"Architecting and building robust, scalable software systems. Focused on Clean Architecture, performance optimization, and solving complex engineering problems to deliver enterprise-grade solutions."')
    ON CONFLICT(key) DO NOTHING`);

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
