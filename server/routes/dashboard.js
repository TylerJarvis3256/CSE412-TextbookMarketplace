const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get dashboard stats and recent activity
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Get active listings count
    const activeListings = await db.query(
      `SELECT COUNT(*) as count FROM Listing WHERE seller_id = $1 AND status = 'active'`,
      [userId]
    );

    // Get pending offers received count
    const offersReceived = await db.query(
      `SELECT COUNT(*) as count FROM Offer o
       JOIN Listing l ON o.listing_id = l.listing_id
       WHERE l.seller_id = $1 AND o.status = 'pending'`,
      [userId]
    );

    // Get pending offers made count
    const offersMade = await db.query(
      `SELECT COUNT(*) as count FROM Offer
       WHERE buyer_id = $1 AND status = 'pending'`,
      [userId]
    );

    // Get recent transactions count
    const recentTransactions = await db.query(
      `SELECT COUNT(*) as count FROM Transaction
       WHERE (seller_id = $1 OR buyer_id = $1)
       AND date >= CURRENT_DATE - INTERVAL '30 days'`,
      [userId]
    );

    res.json({
      activeListings: parseInt(activeListings.rows[0].count),
      offersReceived: parseInt(offersReceived.rows[0].count),
      offersMade: parseInt(offersMade.rows[0].count),
      recentTransactions: parseInt(recentTransactions.rows[0].count),
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get recent activity
router.get('/activity', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Recent offers on my listings
    const recentOffersReceived = await db.query(`
      SELECT 'offer_received' as type,
        o.created_at,
        o.offer_id as id,
        o.amount,
        u.name as user_name,
        b.title as book_title,
        l.listing_id
      FROM Offer o
      JOIN Listing l ON o.listing_id = l.listing_id
      JOIN Users u ON o.buyer_id = u.user_id
      JOIN Book b ON l.book_id = b.book_id
      WHERE l.seller_id = $1 AND o.status = 'pending'
      ORDER BY o.created_at DESC
      LIMIT 5
    `, [userId]);

    // My recent offers
    const myRecentOffers = await db.query(`
      SELECT 'offer_made' as type,
        o.created_at,
        o.offer_id as id,
        o.amount,
        o.status,
        b.title as book_title,
        l.listing_id
      FROM Offer o
      JOIN Listing l ON o.listing_id = l.listing_id
      JOIN Book b ON l.book_id = b.book_id
      WHERE o.buyer_id = $1
      ORDER BY o.created_at DESC
      LIMIT 5
    `, [userId]);

    // Recent messages
    const recentMessages = await db.query(`
      SELECT 'message' as type,
        m.created_at,
        m.message_id as id,
        m.body,
        u.name as user_name,
        b.title as book_title,
        l.listing_id
      FROM Message m
      JOIN Listing l ON m.listing_id = l.listing_id
      JOIN Users u ON m.sender_id = u.user_id
      JOIN Book b ON l.book_id = b.book_id
      WHERE m.recipient_id = $1
      ORDER BY m.created_at DESC
      LIMIT 5
    `, [userId]);

    // Combine and sort all activities
    const allActivity = [
      ...recentOffersReceived.rows,
      ...myRecentOffers.rows,
      ...recentMessages.rows,
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 10);

    res.json(allActivity);
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
