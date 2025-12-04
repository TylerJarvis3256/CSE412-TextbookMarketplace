const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get listings with filters and search
router.get('/', async (req, res) => {
  try {
    const { dept_id, course_id, condition, min_price, max_price, search, sort, status } = req.query;

    let query = `
      SELECT l.*,
        u.name as seller_name,
        u.email as seller_email,
        b.book_id,
        b.title as book_title,
        b.isbn,
        b.edition,
        b.publisher,
        b.year,
        c.course_id,
        c.code as course_code,
        c.title as course_title,
        d.dept_id,
        d.code as dept_code,
        d.name as dept_name,
        STRING_AGG(DISTINCT a.name, ', ' ORDER BY a.name) as authors
      FROM Listing l
      LEFT JOIN Users u ON l.seller_id = u.user_id
      LEFT JOIN Book b ON l.book_id = b.book_id
      LEFT JOIN Course c ON l.course_id = c.course_id
      LEFT JOIN Department d ON (c.dept_id = d.dept_id OR b.dept_id = d.dept_id)
      LEFT JOIN BookAuthor ba ON b.book_id = ba.book_id
      LEFT JOIN Author a ON ba.author_id = a.author_id
    `;

    const conditions = [];
    const params = [];
    let paramCount = 1;

    // Default to active listings unless status specified
    if (status) {
      conditions.push(`l.status = $${paramCount}`);
      params.push(status);
      paramCount++;
    } else {
      conditions.push(`l.status IN ('active', 'pending')`);
    }

    if (dept_id) {
      conditions.push(`(c.dept_id = $${paramCount} OR b.dept_id = $${paramCount})`);
      params.push(dept_id);
      paramCount++;
    }

    if (course_id) {
      conditions.push(`l.course_id = $${paramCount}`);
      params.push(course_id);
      paramCount++;
    }

    if (condition) {
      conditions.push(`l.condition = $${paramCount}`);
      params.push(condition);
      paramCount++;
    }

    if (min_price) {
      conditions.push(`l.price >= $${paramCount}`);
      params.push(parseFloat(min_price));
      paramCount++;
    }

    if (max_price) {
      conditions.push(`l.price <= $${paramCount}`);
      params.push(parseFloat(max_price));
      paramCount++;
    }

    if (search) {
      conditions.push(`(
        b.title ILIKE $${paramCount} OR
        b.isbn ILIKE $${paramCount} OR
        a.name ILIKE $${paramCount}
      )`);
      params.push(`%${search}%`);
      paramCount++;
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY l.listing_id, u.user_id, b.book_id, c.course_id, d.dept_id';

    // Sorting
    if (sort === 'price_asc') {
      query += ' ORDER BY l.price ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY l.price DESC';
    } else if (sort === 'date_asc') {
      query += ' ORDER BY l.created_at ASC';
    } else {
      query += ' ORDER BY l.created_at DESC';
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's own listings
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT l.*,
        b.title as book_title,
        b.isbn,
        b.edition,
        c.code as course_code,
        c.title as course_title,
        d.code as dept_code,
        (SELECT COUNT(*) FROM Offer o WHERE o.listing_id = l.listing_id AND o.status = 'pending') as pending_offers
      FROM Listing l
      LEFT JOIN Book b ON l.book_id = b.book_id
      LEFT JOIN Course c ON l.course_id = c.course_id
      LEFT JOIN Department d ON c.dept_id = d.dept_id
      WHERE l.seller_id = $1
    `;

    const params = [req.user.user_id];

    if (status) {
      query += ' AND l.status = $2';
      params.push(status);
    }

    query += ' ORDER BY l.created_at DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get my listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single listing details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT l.*,
        u.user_id as seller_id,
        u.name as seller_name,
        u.email as seller_email,
        b.book_id,
        b.title as book_title,
        b.isbn,
        b.edition,
        b.publisher,
        b.year,
        c.course_id,
        c.code as course_code,
        c.title as course_title,
        d.dept_id,
        d.code as dept_code,
        d.name as dept_name,
        STRING_AGG(DISTINCT a.name, ', ' ORDER BY a.name) as authors
      FROM Listing l
      LEFT JOIN Users u ON l.seller_id = u.user_id
      LEFT JOIN Book b ON l.book_id = b.book_id
      LEFT JOIN Course c ON l.course_id = c.course_id
      LEFT JOIN Department d ON (c.dept_id = d.dept_id OR b.dept_id = d.dept_id)
      LEFT JOIN BookAuthor ba ON b.book_id = ba.book_id
      LEFT JOIN Author a ON ba.author_id = a.author_id
      WHERE l.listing_id = $1
      GROUP BY l.listing_id, u.user_id, b.book_id, c.course_id, d.dept_id
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create listing
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { book_id, course_id, price, condition } = req.body;
    const seller_id = req.user.user_id;

    if (!book_id || !price || !condition) {
      return res.status(400).json({ error: 'Book, price, and condition are required' });
    }

    const result = await db.query(
      `INSERT INTO Listing (seller_id, book_id, course_id, price, condition, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       RETURNING *`,
      [seller_id, book_id, course_id, parseFloat(price), condition]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update listing
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { price, condition, status } = req.body;

    // Verify ownership
    const listingCheck = await db.query(
      'SELECT * FROM Listing WHERE listing_id = $1',
      [id]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listingCheck.rows[0].seller_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Not authorized to update this listing' });
    }

    const updates = [];
    const params = [];
    let paramCount = 1;

    if (price !== undefined) {
      updates.push(`price = $${paramCount}`);
      params.push(parseFloat(price));
      paramCount++;
    }

    if (condition) {
      updates.push(`condition = $${paramCount}`);
      params.push(condition);
      paramCount++;
    }

    if (status) {
      updates.push(`status = $${paramCount}`);
      params.push(status);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    params.push(id);
    const query = `UPDATE Listing SET ${updates.join(', ')} WHERE listing_id = $${paramCount} RETURNING *`;

    const result = await db.query(query, params);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
