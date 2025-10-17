# 21 - Database Schema

## Executive Summary

Complete PostgreSQL database schema for the Tareq Al-Omari Portfolio System. The schema consists of **8 tables** designed for performance, data integrity, and bilingual content support.

## Entity Relationship Diagram (Text)

```
users (1) ────────── no direct relations
  │
projects (1) ────── (∞) project_images
  │
blog_posts (1) ───── no direct relations
  │
messages ──────────── no direct relations
  │
skills ────────────── no direct relations
  │
settings ──────────── key-value store
```

## Tables

### 1. users

Stores admin credentials for dashboard authentication.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | Unique identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Login email |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt hash |
| name | VARCHAR(255) | NOT NULL | Display name |
| role | VARCHAR(50) | DEFAULT 'admin' | User role |
| created_at | TIMESTAMP | DEFAULT NOW() | Account created |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last updated |

**Indexes**: UNIQUE on email

**Seed Data**:
```
email: admin@tareqalomari.dev
password: admin123 (bcrypt hashed)
name: Tareq Al-Omari
```

### 2. projects

Stores portfolio projects with bilingual content.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | Unique identifier |
| title_en | VARCHAR(255) | NOT NULL | English title |
| title_ar | VARCHAR(255) | NOT NULL | Arabic title |
| slug | VARCHAR(255) | UNIQUE, NOT NULL | URL-friendly identifier |
| description_en | TEXT | — | English full description |
| description_ar | TEXT | — | Arabic full description |
| brief_en | VARCHAR(500) | — | English short description |
| brief_ar | VARCHAR(500) | — | Arabic short description |
| role | VARCHAR(100) | — | Role (Solo/Team Lead/Contributor) |
| tech_stack | JSONB | DEFAULT '[]' | Array of technology strings |
| year | INTEGER | — | Project year |
| timeline | VARCHAR(100) | — | Development timeline |
| github_url | VARCHAR(500) | — | GitHub repository URL |
| live_url | VARCHAR(500) | — | Live demo URL |
| featured | BOOLEAN | DEFAULT false | Show on homepage |
| display_order | INTEGER | DEFAULT 0 | Sort order |
| category | VARCHAR(50) | DEFAULT 'backend' | Category enum |
| status | VARCHAR(50) | DEFAULT 'published' | published/draft |
| created_at | TIMESTAMP | DEFAULT NOW() | Record created |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last updated |

**Indexes**: UNIQUE on slug, Index on category, Index on featured, Index on display_order

**Category Enum Values**: `backend`, `fullstack`, `ai`, `mobile`, `innovative`, `desktop`, `other`

### 3. project_images

Stores images associated with projects.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | Unique identifier |
| project_id | UUID | FK → projects(id) ON DELETE CASCADE | Parent project |
| url | VARCHAR(500) | NOT NULL | Image URL |
| alt_text | VARCHAR(255) | — | Alternative text (accessibility) |
| display_order | INTEGER | DEFAULT 0 | Sort order |

**Indexes**: Index on project_id, CASCADE on project delete

### 4. blog_posts

Stores bilingual blog articles with full content.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | Unique identifier |
| title_en | VARCHAR(255) | NOT NULL | English title |
| title_ar | VARCHAR(255) | NOT NULL | Arabic title |
| slug | VARCHAR(255) | UNIQUE, NOT NULL | URL-friendly identifier |
| excerpt_en | TEXT | — | English summary |
| excerpt_ar | TEXT | — | Arabic summary |
| content_en | TEXT | — | English full content (MDX) |
| content_ar | TEXT | — | Arabic full content (MDX) |
| cover_image | VARCHAR(500) | — | Featured image URL |
| tags | JSONB | DEFAULT '[]' | Array of tag strings |
| published | BOOLEAN | DEFAULT false | Published status |
| published_at | TIMESTAMP | — | When published |
| created_at | TIMESTAMP | DEFAULT NOW() | Record created |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last updated |

**Indexes**: UNIQUE on slug, Index on published, Index on published_at, Index on tags (GIN)

### 5. messages

Stores contact form submissions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | Unique identifier |
| name | VARCHAR(255) | NOT NULL | Sender name |
| email | VARCHAR(255) | NOT NULL | Sender email |
| subject | VARCHAR(500) | — | Message subject |
| message | TEXT | NOT NULL | Message body |
| is_read | BOOLEAN | DEFAULT false | Read by admin |
| replied | BOOLEAN | DEFAULT false | Replied to sender |
| created_at | TIMESTAMP | DEFAULT NOW() | Received time |

**Indexes**: Index on is_read, Index on created_at

### 6. skills

Stores technical skills with proficiency levels.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | Unique identifier |
| name | VARCHAR(255) | NOT NULL | Skill name (e.g., ".NET (C#)") |
| category | VARCHAR(50) | NOT NULL | Category enum |
| proficiency | INTEGER | CHECK 1-5, DEFAULT 3 | Skill level (1=Beginner, 5=Expert) |
| display_order | INTEGER | DEFAULT 0 | Sort order |
| icon | VARCHAR(255) | — | Icon identifier (optional) |

**Indexes**: Index on category, Index on display_order

**Category Enum Values**: `language`, `framework`, `database`, `devops`, `ai`, `tool`, `cloud`, `other`

### 7. settings

Key-value store for site-wide settings.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| key | VARCHAR(255) | PK | Setting key |
| value | JSONB | NOT NULL | Setting value (JSON) |

**Default Seed Data**:

| key | value (JSON) |
|-----|--------------|
| site_title | "طارق العمري - مهندس برمجيات" |
| site_description | "موقع طارق العمري الشخصي" |
| site_title_en | "Tareq Al-Omari - Software Engineer" |
| site_description_en | "Tareq Al-Omari's Personal Portfolio" |
| email | "tareq@tareqalomari.dev" |
| social_github | "" |
| social_linkedin | "" |
| social_twitter | "" |
| about_text_ar | "مهندس برمجيات واجهات خلفية..." |
| about_text_en | "Backend Software Engineer..." |
| hero_tagline_ar | "مهندس واجهات خلفية. محلل مشاكل بالذكاء الاصطناعي." |
| hero_tagline_en | "Backend Engineer. AI Problem Solver." |

## SQL Creation Script

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_en VARCHAR(255) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  brief_en VARCHAR(500),
  brief_ar VARCHAR(500),
  role VARCHAR(100),
  tech_stack JSONB DEFAULT '[]',
  year INTEGER,
  timeline VARCHAR(100),
  github_url VARCHAR(500),
  live_url VARCHAR(500),
  featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  category VARCHAR(50) DEFAULT 'backend',
  status VARCHAR(50) DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(255),
  display_order INTEGER DEFAULT 0
);

CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_en VARCHAR(255) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt_en TEXT,
  excerpt_ar TEXT,
  content_en TEXT,
  content_ar TEXT,
  cover_image VARCHAR(500),
  tags JSONB DEFAULT '[]',
  published BOOLEAN DEFAULT false,
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(500),
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  replied BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  proficiency INTEGER DEFAULT 3 CHECK (proficiency >= 1 AND proficiency <= 5),
  display_order INTEGER DEFAULT 0,
  icon VARCHAR(255)
);

CREATE TABLE settings (
  key VARCHAR(255) PRIMARY KEY,
  value JSONB NOT NULL
);

-- Indexes
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_projects_order ON projects(display_order);
CREATE INDEX idx_project_images_project ON project_images(project_id);
CREATE INDEX idx_blog_posts_published ON blog_posts(published);
CREATE INDEX idx_blog_posts_published_at ON blog_posts(published_at);
CREATE INDEX idx_messages_is_read ON messages(is_read);
CREATE INDEX idx_messages_created ON messages(created_at);
CREATE INDEX idx_skills_category ON skills(category);
CREATE INDEX idx_skills_order ON skills(display_order);
```

## Data Relationships & Integrity

| Constraint | Type | Description |
|-----------|------|-------------|
| projects.slug | UNIQUE | Prevents duplicate URL slugs |
| projects.id → project_images.project_id | FOREIGN KEY | CASCADE delete — removing a project removes its images |
| settings.key | PRIMARY KEY | No duplicate settings |
| skills.proficiency | CHECK | Value must be between 1 and 5 |

## Migration Strategy

### Development
```bash
node src/config/migrate.js   # Creates all tables + seeds defaults
node src/config/seed.js      # Seeds sample data
```

### Production
```bash
NODE_ENV=production node src/config/migrate.js
```

### Adding New Columns
1. Add column to the SQL in migrate.js
2. Run migrate again (tables use IF NOT EXISTS, columns use ALTER TABLE)
3. Update the corresponding controller if needed

### Backup Strategy
```bash
pg_dump tareq_portfolio > backup_$(date +%Y%m%d).sql
```

## Performance Optimization

| Optimization | Implementation |
|-------------|---------------|
| Connection pooling | pg Pool (not Client) |
| Indexed queries | All WHERE/ORDER BY columns indexed |
| JSONB indexing | GIN index on JSONB columns for tag search |
| Pagination | LIMIT/OFFSET with count query |
| Materialized views | Not needed at this scale |
| Caching | Application-level cache for settings |
| Connection limits | Pool max: 20 connections |

## Future Schema Considerations

| Feature | Required Changes |
|---------|-----------------|
| Categories for blog | Add `categories` table + FK in blog_posts |
| Comments on blog | Add `comments` table |
| Newsletter subscribers | Add `subscribers` table |
| Analytics events | Add `page_views` table |
| Portfolio settings | Add more rows to settings table |
| Media library | Add `media` table for reusable assets |
| Multiple admins | Add role field + permissions table |

## Recommendations

1. **Always use parameterized queries** — Never concatenate SQL strings
2. **Add indexes early** — Before data grows large
3. **Use JSONB for flexible fields** — tech_stack and tags benefit from this
4. **Set appropriate defaults** — featured=false, published=false, display_order=0
5. **Plan for soft deletes** — If deletion concern arises, add `deleted_at` column
6. **Regular backups** — At least weekly for production
7. **Monitor slow queries** — PostgreSQL's `pg_stat_statements` extension
