const db = require('../config/database');

exports.getAll = async (req, res, next) => {
  try {
    const { category, status, featured, page = 1, limit = 20 } = req.query;
    const safePage = Math.max(parseInt(page) || 1, 1);
    const safeLimit = Math.min(Math.max(parseInt(limit) || 20, 1), 50);
    const offset = (safePage - 1) * safeLimit;

    const isAdmin = req.user?.role === 'admin';
    let sql = 'FROM projects WHERE 1=1';
    const params = [];

    if (category) { params.push(category); sql += ` AND category = $${params.length}`; }
    // Drafts are admin-only: anonymous callers always see published, even with ?status=.
    if (isAdmin && status) { params.push(status); sql += ` AND status = $${params.length}`; }
    else if (!isAdmin) { sql += ` AND status = 'published'`; }
    if (featured === 'true') { sql += ' AND featured = 1'; }

    const countResult = await db.query(`SELECT COUNT(*) AS count ${sql}`, params);
    const total = parseInt(countResult.rows[0].count);

    // countOnly: homepage stats need just the number, not a full row.
    if (req.query.countOnly === '1') {
      return res.json({ data: [], meta: { page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) } });
    }

    params.push(safeLimit);
    params.push(offset);
    const dataResult = await db.query(
      `SELECT * ${sql} ORDER BY display_order ASC, created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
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
    // Drafts are admin-only even by direct slug URL.
    const isAdmin = req.user?.role === 'admin';
    const result = await db.query(
      isAdmin
        ? 'SELECT * FROM projects WHERE slug = $1'
        : `SELECT * FROM projects WHERE slug = $1 AND status = 'published'`,
      [req.params.slug]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const project = result.rows[0];
    const imagesResult = await db.query(
      'SELECT * FROM project_images WHERE project_id = $1 ORDER BY display_order ASC',
      [project.id]
    );
    project.images = imagesResult.rows || [];
    res.json(project);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title_en, title_ar, slug, description_en, description_ar, brief_en, brief_ar, role, tech_stack, year, timeline, github_url, live_url, category, cover_image } = req.body;
    const result = await db.query(
      `INSERT INTO projects (title_en, title_ar, slug, description_en, description_ar, brief_en, brief_ar, role, tech_stack, year, timeline, github_url, live_url, category, cover_image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [title_en, title_ar, slug, description_en, description_ar, brief_en, brief_ar, role, JSON.stringify(tech_stack || []), year, timeline, github_url, live_url, category, cover_image]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = ['title_en', 'title_ar', 'slug', 'description_en', 'description_ar', 'brief_en', 'brief_ar', 'role', 'tech_stack', 'year', 'timeline', 'github_url', 'live_url', 'featured', 'status', 'category', 'display_order', 'cover_image'];
    const updates = [];
    const params = [];
    let idx = 1;

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = $${idx}`);
        params.push(field === 'tech_stack' ? JSON.stringify(req.body[field]) : req.body[field]);
        idx++;
      }
    }

    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);
    const result = await db.query(
      `UPDATE projects SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Project not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const result = await db.query('DELETE FROM projects WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
};

exports.reorder = async (req, res, next) => {
  try {
    const { orders } = req.body; // [{id, display_order}]
    if (!Array.isArray(orders) || orders.length === 0 || orders.length > 200) {
      return res.status(400).json({ error: 'orders must be a non-empty array (max 200)' });
    }
    for (const item of orders) {
      await db.query('UPDATE projects SET display_order = $1 WHERE id = $2', [item.display_order, item.id]);
    }
    res.json({ message: 'Reordered' });
  } catch (err) {
    next(err);
  }
};
