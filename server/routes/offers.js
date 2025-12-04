const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Create offer
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { listing_id, amount } = req.body;
    const buyer_id = req.user.user_id;

    if (!listing_id || !amount) {
      return res.status(400).json({ error: 'Listing and amount are required' });
    }

    // Check if listing exists and is active
    const listingCheck = await db.query(
      'SELECT * FROM Listing WHERE listing_id = $1',
      [listing_id]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const listing = listingCheck.rows[0];

    if (listing.status !== 'active') {
      return res.status(400).json({ error: 'Listing is not active' });
    }

    if (listing.seller_id === buyer_id) {
      return res.status(400).json({ error: 'Cannot make offer on your own listing' });
    }

    // Check if user already has a pending offer on this listing
    const existingOffer = await db.query(
      'SELECT * FROM Offer WHERE listing_id = $1 AND buyer_id = $2 AND status = $3',
      [listing_id, buyer_id, 'pending']
    );

    if (existingOffer.rows.length > 0) {
      return res.status(400).json({ error: 'You already have a pending offer on this listing' });
    }

    const result = await db.query(
      `INSERT INTO Offer (listing_id, buyer_id, amount, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING *`,
      [listing_id, buyer_id, parseFloat(amount)]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get offers made by user
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT o.*,
        l.listing_id,
        l.price as listing_price,
        l.condition,
        l.status as listing_status,
        b.title as book_title,
        b.isbn,
        u.name as seller_name
      FROM Offer o
      JOIN Listing l ON o.listing_id = l.listing_id
      JOIN Book b ON l.book_id = b.book_id
      JOIN Users u ON l.seller_id = u.user_id
      WHERE o.buyer_id = $1
      ORDER BY o.created_at DESC
    `, [req.user.user_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get my offers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get offers received on user's listings
router.get('/received', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT o.*,
        l.listing_id,
        l.price as listing_price,
        l.condition,
        b.title as book_title,
        b.isbn,
        u.name as buyer_name,
        u.email as buyer_email
      FROM Offer o
      JOIN Listing l ON o.listing_id = l.listing_id
      JOIN Book b ON l.book_id = b.book_id
      JOIN Users u ON o.buyer_id = u.user_id
      WHERE l.seller_id = $1
      ORDER BY o.created_at DESC
    `, [req.user.user_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get received offers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get offers for a specific listing
router.get('/listing/:listing_id', authMiddleware, async (req, res) => {
  try {
    const { listing_id } = req.params;

    // Verify user is the seller
    const listingCheck = await db.query(
      'SELECT * FROM Listing WHERE listing_id = $1',
      [listing_id]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listingCheck.rows[0].seller_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const result = await db.query(`
      SELECT o.*,
        u.name as buyer_name,
        u.email as buyer_email
      FROM Offer o
      JOIN Users u ON o.buyer_id = u.user_id
      WHERE o.listing_id = $1
      ORDER BY o.created_at DESC
    `, [listing_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get listing offers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Accept offer
router.put('/:id/accept', authMiddleware, async (req, res) => {
  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    // Get offer details
    const offerResult = await client.query(`
      SELECT o.*, l.seller_id, l.book_id, l.course_id
      FROM Offer o
      JOIN Listing l ON o.listing_id = l.listing_id
      WHERE o.offer_id = $1
    `, [req.params.id]);

    if (offerResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = offerResult.rows[0];

    // Verify user is the seller
    if (offer.seller_id !== req.user.user_id) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (offer.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Offer is not pending' });
    }

    // Accept the offer
    await client.query(
      `UPDATE Offer SET status = 'accepted' WHERE offer_id = $1`,
      [req.params.id]
    );

    // Mark listing as sold
    await client.query(
      `UPDATE Listing SET status = 'sold' WHERE listing_id = $1`,
      [offer.listing_id]
    );

    // Decline all other pending offers on this listing
    await client.query(
      `UPDATE Offer SET status = 'declined'
       WHERE listing_id = $1 AND offer_id != $2 AND status = 'pending'`,
      [offer.listing_id, req.params.id]
    );

    // Create transaction record
    await client.query(
      `INSERT INTO Transaction (listing_id, seller_id, buyer_id, final_price, date)
       VALUES ($1, $2, $3, $4, CURRENT_DATE)`,
      [offer.listing_id, offer.seller_id, offer.buyer_id, offer.amount]
    );

    await client.query('COMMIT');

    res.json({ message: 'Offer accepted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Accept offer error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// Decline offer
router.put('/:id/decline', authMiddleware, async (req, res) => {
  try {
    // Get offer details
    const offerResult = await db.query(`
      SELECT o.*, l.seller_id
      FROM Offer o
      JOIN Listing l ON o.listing_id = l.listing_id
      WHERE o.offer_id = $1
    `, [req.params.id]);

    if (offerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = offerResult.rows[0];

    // Verify user is the seller
    if (offer.seller_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (offer.status !== 'pending') {
      return res.status(400).json({ error: 'Offer is not pending' });
    }

    await db.query(
      `UPDATE Offer SET status = 'declined' WHERE offer_id = $1`,
      [req.params.id]
    );

    res.json({ message: 'Offer declined successfully' });
  } catch (error) {
    console.error('Decline offer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Withdraw offer
router.put('/:id/withdraw', authMiddleware, async (req, res) => {
  try {
    // Get offer details
    const offerResult = await db.query(
      'SELECT * FROM Offer WHERE offer_id = $1',
      [req.params.id]
    );

    if (offerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const offer = offerResult.rows[0];

    // Verify user is the buyer
    if (offer.buyer_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (offer.status !== 'pending') {
      return res.status(400).json({ error: 'Offer is not pending' });
    }

    await db.query(
      `UPDATE Offer SET status = 'withdrawn' WHERE offer_id = $1`,
      [req.params.id]
    );

    res.json({ message: 'Offer withdrawn successfully' });
  } catch (error) {
    console.error('Withdraw offer error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
