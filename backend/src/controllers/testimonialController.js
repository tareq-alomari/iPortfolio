const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

exports.createPublic = async (req, res, next) => {
  try {
    const { name, position, content, rating } = req.body;
    if (!name?.trim() || !content?.trim()) {
      return next(new AppError('Name and content are required', 400));
    }
    const r = rating ? parseInt(rating, 10) : 5;
    // Defense in depth: route validator normally rejects these first.
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return next(new AppError('Rating must be between 1 and 5', 400));
    }
    
    const result = await db.query(
      `INSERT INTO testimonials (name, position, content, rating, status) 
       VALUES ($1, $2, $3, $4, 'pending') RETURNING *`,
      [name, position || null, content, r]
    );

    res.status(201).json({
      status: 'success',
      message: 'Testimonial submitted successfully and is pending approval',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

exports.listPublic = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT id, name, position, content, rating, created_at 
       FROM testimonials WHERE status = 'approved' 
       ORDER BY created_at DESC LIMIT 10`
    );
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (err) {
    next(err);
  }
};

exports.listAdmin = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT * FROM testimonials ORDER BY created_at DESC`
    );
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return next(new AppError('Invalid status', 400));
    }

    const result = await db.query(
      `UPDATE testimonials SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) return next(new AppError('Not found', 404));
    res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, position, content, rating } = req.body;
    if (rating !== undefined) {
      const r = parseInt(rating, 10);
      if (!Number.isInteger(r) || r < 1 || r > 5) {
        return next(new AppError('Rating must be between 1 and 5', 400));
      }
    }
    const result = await db.query(
      `UPDATE testimonials 
       SET name = COALESCE($1, name), 
           position = COALESCE($2, position), 
           content = COALESCE($3, content), 
           rating = COALESCE($4, rating)
       WHERE id = $5 RETURNING *`,
      [name, position, content, rating, id]
    );
    if (result.rows.length === 0) return next(new AppError('Not found', 404));
    res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query(`DELETE FROM testimonials WHERE id = $1 RETURNING id`, [id]);
    if (result.rows.length === 0) return next(new AppError('Not found', 404));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
