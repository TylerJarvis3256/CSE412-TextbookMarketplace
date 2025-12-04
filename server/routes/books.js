const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get books with search and filters
router.get('/', async (req, res) => {
  try {
    const { search, dept_id } = req.query;

    let query = `
      SELECT DISTINCT b.*,
        d.code as dept_code,
        d.name as dept_name,
        STRING_AGG(DISTINCT a.name, ', ' ORDER BY a.name) as authors
      FROM Book b
      LEFT JOIN Department d ON b.dept_id = d.dept_id
      LEFT JOIN BookAuthor ba ON b.book_id = ba.book_id
      LEFT JOIN Author a ON ba.author_id = a.author_id
    `;

    const conditions = [];
    const params = [];
    let paramCount = 1;

    if (search) {
      conditions.push(`(
        b.title ILIKE $${paramCount} OR
        b.isbn ILIKE $${paramCount} OR
        a.name ILIKE $${paramCount}
      )`);
      params.push(`%${search}%`);
      paramCount++;
    }

    if (dept_id) {
      conditions.push(`b.dept_id = $${paramCount}`);
      params.push(dept_id);
      paramCount++;
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY b.book_id, d.code, d.name ORDER BY b.title';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single book with authors
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const bookResult = await db.query(`
      SELECT b.*, d.code as dept_code, d.name as dept_name
      FROM Book b
      LEFT JOIN Department d ON b.dept_id = d.dept_id
      WHERE b.book_id = $1
    `, [id]);

    if (bookResult.rows.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    const authorsResult = await db.query(`
      SELECT a.*
      FROM Author a
      JOIN BookAuthor ba ON a.author_id = ba.author_id
      WHERE ba.book_id = $1
      ORDER BY a.name
    `, [id]);

    const book = bookResult.rows[0];
    book.authors = authorsResult.rows;

    res.json(book);
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new book
router.post('/', authMiddleware, async (req, res) => {
  const client = await db.pool.connect();

  try {
    const { isbn, title, edition, publisher, year, dept_id, author_ids } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Book title is required' });
    }

    await client.query('BEGIN');

    // Check if book with ISBN already exists
    if (isbn) {
      const existing = await client.query(
        'SELECT * FROM Book WHERE isbn = $1',
        [isbn]
      );
      if (existing.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Book with this ISBN already exists' });
      }
    }

    // Insert book
    const bookResult = await client.query(
      `INSERT INTO Book (isbn, title, edition, publisher, year, dept_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [isbn, title, edition, publisher, year, dept_id]
    );

    const book = bookResult.rows[0];

    // Insert book-author relationships
    if (author_ids && author_ids.length > 0) {
      for (const author_id of author_ids) {
        await client.query(
          'INSERT INTO BookAuthor (book_id, author_id) VALUES ($1, $2)',
          [book.book_id, author_id]
        );
      }
    }

    await client.query('COMMIT');

    // Fetch complete book data
    const completeBook = await db.query(`
      SELECT b.*, d.code as dept_code, d.name as dept_name,
        STRING_AGG(a.name, ', ') as authors
      FROM Book b
      LEFT JOIN Department d ON b.dept_id = d.dept_id
      LEFT JOIN BookAuthor ba ON b.book_id = ba.book_id
      LEFT JOIN Author a ON ba.author_id = a.author_id
      WHERE b.book_id = $1
      GROUP BY b.book_id, d.code, d.name
    `, [book.book_id]);

    res.status(201).json(completeBook.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create book error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

module.exports = router;
