const db = require('../config/database');

exports.getAll = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM skills ORDER BY display_order ASC, name ASC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, name_ar, category, proficiency, icon } = req.body;
    const result = await db.query(
      'INSERT INTO skills (name, name_ar, category, proficiency, icon) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [name, name_ar, category, proficiency, icon]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, name_ar, category, proficiency, icon, display_order } = req.body;
    // COALESCE: omitted fields keep their values instead of being wiped to NULL.
    const result = await db.query(
      `UPDATE skills SET name=COALESCE($1,name), name_ar=COALESCE($2,name_ar),
        category=COALESCE($3,category), proficiency=COALESCE($4,proficiency),
        icon=COALESCE($5,icon), display_order=COALESCE($6,display_order)
       WHERE id=$7 RETURNING *`,
      [name, name_ar, category, proficiency, icon, display_order, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Skill not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await db.query('DELETE FROM skills WHERE id = $1', [req.params.id]);
    res.json({ message: 'Skill deleted' });
  } catch (err) {
    next(err);
  }
};
