const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

exports.list = async (req, res, next) => {
  try {
    const { type } = req.query;
    let query = 'SELECT * FROM categories';
    const params = [];
    if (type) {
      query += ' WHERE type = $1';
      params.push(type);
    }
    query += ' ORDER BY name_en ASC';
    const result = await db.query(query, params);
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name_en, name_ar, type } = req.body;
    if (!name_en || !name_ar || !type) {
      return next(new AppError('Please provide name_en, name_ar, and type', 400));
    }
    const result = await db.query(
      'INSERT INTO categories (name_en, name_ar, type) VALUES ($1, $2, $3) RETURNING *',
      [name_en, name_ar, type]
    );
    res.status(201).json({ status: 'success', data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name_en, name_ar, type } = req.body;
    const result = await db.query(
      `UPDATE categories 
       SET name_en = COALESCE($1, name_en), 
           name_ar = COALESCE($2, name_ar), 
           type = COALESCE($3, type)
       WHERE id = $4 RETURNING *`,
      [name_en, name_ar, type, id]
    );
    if (result.rows.length === 0) return next(new AppError('Not found', 404));
    res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM categories WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return next(new AppError('Not found', 404));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
