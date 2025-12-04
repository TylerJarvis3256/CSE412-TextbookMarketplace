# Demo Script for Video Presentation

This script outlines a 5-minute demonstration flow for the ASU Textbook Marketplace application.

## Pre-Demo Setup

1. Ensure both backend and frontend are running
2. Have two browser windows ready (for different users)
3. Clear any existing demo data or use fresh database

## Demo Flow (5 minutes)

### Part 1: Registration & Login (30 seconds)

**Narrator:** "Welcome to the ASU Textbook Marketplace, a platform designed for ASU students to buy and sell used textbooks."

**Actions:**
1. Show the login page
2. Click "Register here"
3. Fill in registration form:
   - Name: John Student
   - Email: jstudent@asu.edu (show ASU email requirement)
   - Password: demo123
4. Submit and show automatic login to dashboard

**Key Points to Mention:**
- ASU email validation (@asu.edu required)
- Secure authentication with password hashing
- JWT token-based sessions

---

### Part 2: Browse & Search (45 seconds)

**Narrator:** "Students can browse available textbooks with powerful filtering options."

**Actions:**
1. Click "Browse" in navigation
2. Show the grid of listings
3. Demonstrate filters:
   - Select "CSE" department from dropdown
   - Filter by "Good" condition
   - Enter price range (min: 50, max: 100)
4. Use search bar: type "Algorithms"
5. Show sorting options (Price: Low to High)

**Key Points to Mention:**
- Real-time filtering
- Search by title, ISBN, or author
- Multiple sorting options
- Clear display of book information and pricing

---

### Part 3: Create a Listing (45 seconds)

**Narrator:** "Selling a textbook is simple and straightforward."

**Actions:**
1. Click "Sell Book" button
2. Search for existing book: "Database"
3. Select "Fundamentals of Database Systems"
4. Fill in listing details:
   - Price: $95.00
   - Condition: Like New
   - Course: CSE 412
5. Click "Create Listing"
6. Show the created listing

**Key Points to Mention:**
- Book selection from existing database
- Option to add new books if not found
- Course association for better discovery
- Condition-based pricing

---

### Part 4: Buyer Journey (1.5 minutes)

**Narrator:** "Now let's see the buyer experience."

**Actions:**
1. **Open second browser window** (or use incognito mode)
2. Login as Sarah Johnson (sjohnson@asu.edu / password123)
3. Browse to the listing we just created
4. Click on the listing to view details
5. Show full book information
6. Send a message:
   - "Hi! Is this still available? Does it include the solutions manual?"
7. Make an offer:
   - Enter amount: $90.00
   - Submit offer
8. Show confirmation message

**Key Points to Mention:**
- Detailed book information view
- Direct messaging between buyer and seller
- Offer negotiation system
- Real-time status updates

---

### Part 5: Seller Journey (1 minute)

**Narrator:** "Sellers can manage offers and communicate with potential buyers."

**Actions:**
1. **Switch back to first browser window** (seller view)
2. Go to Dashboard - show notification badge for new offer
3. Click on "My Listings"
4. Click on the listing showing "1 pending offer"
5. View the offer details:
   - Buyer name
   - Offered amount vs asking price
6. Read the message from buyer
7. Reply to message:
   - "Yes, it's available! I can include the PDF solutions manual."
8. Accept the offer
9. Show confirmation:
   - Listing marked as "sold"
   - Transaction created
   - Other pending offers auto-declined

**Key Points to Mention:**
- Centralized offer management
- Message threading per listing
- One-click offer acceptance
- Automatic transaction creation

---

### Part 6: Transaction History (30 seconds)

**Narrator:** "Both buyers and sellers can track their transaction history."

**Actions:**
1. Click "Transactions" in navigation
2. Show the completed transaction:
   - Book details
   - Final price
   - Transaction date
   - Buyer/Seller information
3. Show summary statistics:
   - Total sales
   - Total purchases
   - Revenue and spending

**Key Points to Mention:**
- Complete transaction history
- Separate tracking for sales and purchases
- Financial summaries
- Easy reference for past deals

---

### Closing (30 seconds)

**Narrator:** "The ASU Textbook Marketplace demonstrates key database concepts including:"

**Show on screen or mention:**
- **User Authentication**: Secure registration and login
- **Complex Queries**: Multi-table joins for listings with books, courses, departments
- **Transaction Management**: Atomic offer acceptance with multiple database updates
- **Referential Integrity**: Foreign key constraints maintaining data consistency
- **Indexes**: Optimized queries for fast search and filtering

**Final statement:** "This application provides a practical, real-world solution for the ASU student community while demonstrating enterprise-level database design and implementation."

---

## Tips for Smooth Demo

1. **Pre-create accounts** before the demo to save time
2. **Have data ready** - seed database should be populated
3. **Test run** the entire demo before recording
4. **Use large fonts** and zoom browser to 125-150% for visibility
5. **Clear notifications** and close unnecessary tabs
6. **Disable browser extensions** that might interfere
7. **Use a clean browser profile** for professional appearance

## Technical Highlights to Emphasize

- **Database Schema**: Normalized design with proper relationships
- **Query Optimization**: Strategic use of indexes
- **Data Integrity**: Constraints and cascading deletes
- **Transaction Safety**: ACID properties in offer acceptance
- **Scalability**: Pagination-ready design
- **Security**: Password hashing, JWT tokens, SQL injection prevention

## Backup Talking Points

If you have extra time or questions:
- Show the database schema diagram
- Explain the offer acceptance transaction flow
- Demonstrate error handling (try invalid email, duplicate listings)
- Show responsive design on different screen sizes
