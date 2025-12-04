const express = require('express');
const db = require('../db');

const router = express.Router();

// Get all departments
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM Department ORDER BY code'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
