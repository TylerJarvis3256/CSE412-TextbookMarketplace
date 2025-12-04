const express = require('express');
const db = require('../db');

const router = express.Router();

// Get courses (optionally filtered by department)
router.get('/', async (req, res) => {
  try {
    const { dept_id } = req.query;

    let query = `
      SELECT c.*, d.code as dept_code, d.name as dept_name
      FROM Course c
      LEFT JOIN Department d ON c.dept_id = d.dept_id
    `;
    const params = [];

    if (dept_id) {
      query += ' WHERE c.dept_id = $1';
      params.push(dept_id);
    }

    query += ' ORDER BY d.code, c.code';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
