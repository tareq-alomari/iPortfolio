const db = require('../config/database');

exports.getAll = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    const safePage = Math.max(parseInt(page) || 1, 1);
    const safeLimit = Math.min(Math.max(parseInt(limit) || 20, 1), 50);
    const offset = (safePage - 1) * safeLimit;

    // Drafts are admin-only: anonymous callers always see published.
    const isAdmin = req.user?.role === 'admin';
    let where = isAdmin ? 'WHERE 1=1' : 'WHERE published = 1';
    const params = [];

    if (category) {
      params.push(category);
      where += ` AND category = $${params.length}`;
    }

    const countResult = await db.query(`SELECT COUNT(*) AS count FROM blog_posts ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(safeLimit);
    params.push(offset);
    const dataResult = await db.query(
      `SELECT id, title_en, title_ar, slug, excerpt_en, excerpt_ar, cover_image, tags, category, published, published_at, created_at, updated_at FROM blog_posts ${where} ORDER BY published_at IS NULL, published_at DESC, created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      data: dataResult.rows,
      meta: { page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) },
    });
  } catch (err) {
    next(err);
  }
};

exports.getBySlug = async (req, res, next) => {
  try {
    // The old ?admin=true bypass needed no token — drafts are admin-only now.
    const isAdmin = req.user?.role === 'admin';
    const result = await db.query(
      isAdmin
        ? 'SELECT * FROM blog_posts WHERE slug = $1'
        : 'SELECT * FROM blog_posts WHERE slug = $1 AND published = 1',
      [req.params.slug]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Post not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title_en, title_ar, slug, excerpt_en, excerpt_ar, content_en, content_ar, cover_image, tags, category, published } = req.body;
    const result = await db.query(
      `INSERT INTO blog_posts (title_en, title_ar, slug, excerpt_en, excerpt_ar, content_en, content_ar, cover_image, tags, category, published, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, $11, $12) RETURNING *`,
      [title_en, title_ar, slug, excerpt_en, excerpt_ar, content_en, content_ar, cover_image, JSON.stringify(tags || []), category || 'other', published, published ? new Date() : null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = ['title_en', 'title_ar', 'slug', 'excerpt_en', 'excerpt_ar', 'content_en', 'content_ar', 'cover_image', 'tags', 'category', 'published'];
    const updates = [];
    const params = [];
    let idx = 1;

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = $${idx}`);
        params.push(field === 'tags' ? JSON.stringify(req.body[field]) : req.body[field]);
        idx++;
      }
    }

    if (req.body.published === true) {
      updates.push(`published_at = COALESCE(published_at, CURRENT_TIMESTAMP)`);
    }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    params.push(id);
    const result = await db.query(
      `UPDATE blog_posts SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Post not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const result = await db.query('DELETE FROM blog_posts WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Post not found' });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};
