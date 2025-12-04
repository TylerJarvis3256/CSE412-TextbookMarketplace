const express = require('express');
const db = require('../db');

const router = express.Router();

// Get all authors
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM Author ORDER BY name'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get authors error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create author
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Author name is required' });
    }

    const result = await db.query(
      'INSERT INTO Author (name) VALUES ($1) RETURNING *',
      [name]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create author error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
