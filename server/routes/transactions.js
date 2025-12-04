const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get user's transactions (both purchases and sales)
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT t.*,
        l.listing_id,
        b.title as book_title,
        b.isbn,
        b.edition,
        seller.name as seller_name,
        seller.email as seller_email,
        buyer.name as buyer_name,
        buyer.email as buyer_email,
        CASE
          WHEN t.seller_id = $1 THEN 'sale'
          WHEN t.buyer_id = $1 THEN 'purchase'
        END as transaction_type
      FROM Transaction t
      JOIN Listing l ON t.listing_id = l.listing_id
      JOIN Book b ON l.book_id = b.book_id
      JOIN Users seller ON t.seller_id = seller.user_id
      JOIN Users buyer ON t.buyer_id = buyer.user_id
      WHERE t.seller_id = $1 OR t.buyer_id = $1
      ORDER BY t.date DESC, t.created_at DESC
    `, [req.user.user_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get price history for a book
router.get('/book/:book_id/history', async (req, res) => {
  try {
    const { book_id } = req.params;

    const result = await db.query(`
      SELECT t.final_price, t.date
      FROM Transaction t
      JOIN Listing l ON t.listing_id = l.listing_id
      WHERE l.book_id = $1
      ORDER BY t.date DESC
      LIMIT 10
    `, [book_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get price history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
