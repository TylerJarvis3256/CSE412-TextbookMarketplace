# ASU Textbook Marketplace - Project Summary

## Overview

The ASU Textbook Marketplace is a full-stack web application designed to facilitate the buying and selling of used textbooks among ASU students. This project was developed as part of the CSE 412 Database Systems course to demonstrate practical application of database design principles and implementation.

## Technical Stack

### Frontend
- **React 18** - Modern component-based UI library
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API requests
- **Vite** - Fast build tool and dev server

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **PostgreSQL** - Relational database management system
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **node-postgres (pg)** - PostgreSQL client for Node.js

## Database Design

### Key Tables

1. **Users** - User accounts with authentication
   - Stores hashed passwords for security
   - ASU email validation
   - Created timestamp for account tracking

2. **Book** - Textbook catalog
   - ISBN, title, edition, publisher, year
   - Department association
   - Author relationships (many-to-many)

3. **Listing** - Books available for sale
   - Price, condition, status
   - Course association for context
   - Timestamps for tracking

4. **Offer** - Price negotiations
   - Buyer-submitted offers
   - Status tracking (pending, accepted, declined, withdrawn)
   - Amount and timestamps

5. **Transaction** - Completed sales
   - Buyer and seller information
   - Final price and date
   - Created automatically on offer acceptance

6. **Message** - User communications
   - Listing-specific conversations
   - Sender/recipient tracking
   - Timestamps for threading

7. **Supporting Tables**: Department, Course, Author, BookAuthor

### Database Features

- **Referential Integrity**: Foreign key constraints ensure data consistency
- **Cascading Deletes**: Automatic cleanup of related records
- **Check Constraints**: Data validation (status values, price ranges, etc.)
- **Indexes**: Optimized queries on frequently searched columns
- **ACID Transactions**: Atomic offer acceptance with multiple table updates

## Core Features

### 1. Authentication System
- Registration with ASU email requirement (@asu.edu)
- Password hashing with bcrypt (salt rounds: 10)
- JWT token-based session management
- Protected routes and API endpoints

### 2. Browse & Search
- Multi-criteria filtering:
  - Department
  - Course
  - Condition (new, like-new, good, fair, poor)
  - Price range (min/max)
  - Full-text search (title, ISBN, author)
- Sorting options:
  - Date posted (newest/oldest)
  - Price (low/high)
- Real-time filter updates

### 3. Listing Management
- Create listings with:
  - Book selection from existing catalog
  - Option to add new books
  - Price and condition specification
  - Optional course association
- Edit listing details
- Cancel active listings
- View offer history

### 4. Offer System
- Buyers can make custom price offers
- Sellers receive notifications
- Accept/decline functionality
- Automatic transaction creation on acceptance
- Auto-decline other pending offers when one is accepted
- Withdraw pending offers

### 5. Messaging
- Listing-specific conversations
- Real-time message threads
- Sender/recipient tracking
- Timestamps for chronological display

### 6. Transaction History
- Completed purchase and sale tracking
- Financial summaries
- Transaction details with full book information
- Date and party information

### 7. Dashboard
- Quick stats overview:
  - Active listings count
  - Pending offers (received and made)
  - Recent transactions
- Recent activity feed
- Quick action links

## Key Database Queries

### Complex Join Example (Browse Listings)
```sql
SELECT l.*, u.name as seller_name, b.title as book_title,
       c.code as course_code, d.code as dept_code,
       STRING_AGG(a.name, ', ') as authors
FROM Listing l
LEFT JOIN Users u ON l.seller_id = u.user_id
LEFT JOIN Book b ON l.book_id = b.book_id
LEFT JOIN Course c ON l.course_id = c.course_id
LEFT JOIN Department d ON c.dept_id = d.dept_id
LEFT JOIN BookAuthor ba ON b.book_id = ba.book_id
LEFT JOIN Author a ON ba.author_id = a.author_id
WHERE l.status IN ('active', 'pending')
GROUP BY l.listing_id, u.user_id, b.book_id, c.course_id, d.dept_id
ORDER BY l.created_at DESC
```

### Transaction Example (Accept Offer)
```sql
BEGIN;

-- Update offer status
UPDATE Offer SET status = 'accepted' WHERE offer_id = $1;

-- Mark listing as sold
UPDATE Listing SET status = 'sold' WHERE listing_id = $2;

-- Decline other pending offers
UPDATE Offer SET status = 'declined'
WHERE listing_id = $2 AND offer_id != $1 AND status = 'pending';

-- Create transaction record
INSERT INTO Transaction (listing_id, seller_id, buyer_id, final_price, date)
VALUES ($2, $3, $4, $5, CURRENT_DATE);

COMMIT;
```

## Security Measures

1. **Password Security**
   - Bcrypt hashing with salt
   - Never store plain-text passwords
   - Secure password transmission over HTTPS (production)

2. **Authentication**
   - JWT tokens with expiration
   - Token validation on protected routes
   - Authorization checks (users can only modify their own data)

3. **SQL Injection Prevention**
   - Parameterized queries throughout
   - Input validation on frontend and backend

4. **Data Validation**
   - Email format validation
   - ASU email requirement (@asu.edu)
   - Price and numeric validation
   - Enum constraints for status fields

## Code Organization

```
textbook-marketplace/
├── client/                  # React frontend
│   ├── src/
│   │   ├── api/            # API client configuration
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context (auth)
│   │   ├── pages/          # Page components (routes)
│   │   ├── App.jsx         # Main app with routing
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── tailwind.config.js
├── server/                  # Express backend
│   ├── db/
│   │   ├── index.js        # Database connection pool
│   │   ├── schema.sql      # DDL statements
│   │   └── seed.sql        # Sample data
│   ├── middleware/
│   │   └── auth.js         # JWT verification
│   ├── routes/             # API route handlers
│   │   ├── auth.js         # Authentication endpoints
│   │   ├── listings.js     # Listing CRUD
│   │   ├── offers.js       # Offer management
│   │   ├── messages.js     # Messaging
│   │   ├── transactions.js # Transaction history
│   │   ├── books.js        # Book catalog
│   │   └── ...
│   └── server.js           # Express app configuration
└── README.md
```

## Database Schema Enhancements

Beyond the base requirements, several enhancements were added:

1. **Timestamps** - `created_at` fields for tracking
2. **Password Storage** - `password_hash` column in Users
3. **Additional Indexes** - Performance optimization for common queries
4. **Status Management** - Robust status tracking for listings and offers
5. **Message Threading** - Conversation organization by listing

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Authenticate and receive JWT
- `GET /api/auth/me` - Get current user info (protected)

### Listings
- `GET /api/listings` - Browse with filters/search
- `GET /api/listings/:id` - Get listing details
- `POST /api/listings` - Create new listing (protected)
- `PUT /api/listings/:id` - Update listing (protected)
- `GET /api/listings/mine` - Get user's listings (protected)

### Offers
- `POST /api/offers` - Create offer (protected)
- `GET /api/offers/mine` - Get offers made (protected)
- `GET /api/offers/received` - Get offers received (protected)
- `GET /api/offers/listing/:id` - Get offers for listing (protected)
- `PUT /api/offers/:id/accept` - Accept offer (protected)
- `PUT /api/offers/:id/decline` - Decline offer (protected)
- `PUT /api/offers/:id/withdraw` - Withdraw offer (protected)

### Messages
- `GET /api/messages?listing_id=X` - Get conversation (protected)
- `POST /api/messages` - Send message (protected)

### Transactions
- `GET /api/transactions/mine` - Get transaction history (protected)
- `GET /api/transactions/book/:id/history` - Price history for book

### Reference Data
- `GET /api/departments` - Get all departments
- `GET /api/courses?dept_id=X` - Get courses (filtered)
- `GET /api/authors` - Get all authors
- `GET /api/books?search=X` - Search books
- `POST /api/books` - Create new book (protected)

### Dashboard
- `GET /api/dashboard/stats` - User statistics (protected)
- `GET /api/dashboard/activity` - Recent activity (protected)

## Testing Data

The seed data includes:
- 4 test users with email/password combinations
- 3 departments (CSE, MAT, ENG)
- 8 courses across departments
- 10 authors
- 10 books with proper ISBN and metadata
- 14 listings in various states
- 10 offers with different statuses
- 3 completed transactions
- 15 messages showing conversations

## Performance Considerations

1. **Database Indexing**
   - ISBN lookups
   - Listing status filtering
   - Offer status filtering
   - Foreign key indexes

2. **Query Optimization**
   - JOINs minimized where possible
   - String aggregation for authors
   - Efficient filtering in WHERE clauses

3. **Frontend Optimization**
   - Component-based architecture
   - React hooks for state management
   - Lazy loading potential for large lists

## Future Enhancements

Potential additions for production deployment:

1. **Image Upload** - Book cover images
2. **Rating System** - User ratings and reviews
3. **Email Notifications** - Offer and message alerts
4. **Advanced Search** - Elasticsearch integration
5. **Payment Integration** - Stripe/PayPal for transactions
6. **Mobile App** - React Native version
7. **Admin Panel** - Moderation tools
8. **Analytics Dashboard** - Usage statistics
9. **Recommendation Engine** - ML-based book suggestions
10. **Bulk Upload** - CSV import for book catalogs

## Learning Outcomes

This project demonstrates:
- Database schema design and normalization
- Complex SQL queries with multiple JOINs
- Transaction management and ACID properties
- RESTful API design
- Authentication and authorization
- Frontend-backend integration
- State management in React
- Security best practices

## Conclusion

The ASU Textbook Marketplace successfully demonstrates a production-ready database application with modern web technologies. The project showcases proper database design, secure authentication, complex querying, and a polished user interface suitable for real-world deployment.
