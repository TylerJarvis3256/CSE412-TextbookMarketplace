const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get messages for a listing
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { listing_id } = req.query;

    if (!listing_id) {
      return res.status(400).json({ error: 'Listing ID is required' });
    }

    // Verify user is either buyer or seller
    const listingCheck = await db.query(
      'SELECT seller_id FROM Listing WHERE listing_id = $1',
      [listing_id]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const result = await db.query(`
      SELECT m.*,
        sender.name as sender_name,
        sender.email as sender_email,
        recipient.name as recipient_name,
        recipient.email as recipient_email
      FROM Message m
      JOIN Users sender ON m.sender_id = sender.user_id
      JOIN Users recipient ON m.recipient_id = recipient.user_id
      WHERE m.listing_id = $1
        AND (m.sender_id = $2 OR m.recipient_id = $2)
      ORDER BY m.created_at ASC
    `, [listing_id, req.user.user_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Send message
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { listing_id, recipient_id, body } = req.body;
    const sender_id = req.user.user_id;

    if (!listing_id || !recipient_id || !body) {
      return res.status(400).json({ error: 'Listing, recipient, and message body are required' });
    }

    if (sender_id === recipient_id) {
      return res.status(400).json({ error: 'Cannot send message to yourself' });
    }

    // Verify listing exists
    const listingCheck = await db.query(
      'SELECT * FROM Listing WHERE listing_id = $1',
      [listing_id]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const result = await db.query(
      `INSERT INTO Message (listing_id, sender_id, recipient_id, body)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [listing_id, sender_id, recipient_id, body]
    );

    const message = result.rows[0];

    // Get sender and recipient info
    const fullMessage = await db.query(`
      SELECT m.*,
        sender.name as sender_name,
        sender.email as sender_email,
        recipient.name as recipient_name,
        recipient.email as recipient_email
      FROM Message m
      JOIN Users sender ON m.sender_id = sender.user_id
      JOIN Users recipient ON m.recipient_id = recipient.user_id
      WHERE m.message_id = $1
    `, [message.message_id]);

    res.status(201).json(fullMessage.rows[0]);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
