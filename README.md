# ASU Textbook Marketplace

A web application for ASU students to buy and sell used textbooks. Built with React, Node.js/Express, and PostgreSQL.

## Features

- **User Authentication** - Secure registration and login with JWT tokens (ASU email required)
- **Browse & Search** - Filter listings by department, course, condition, and price
- **Create Listings** - Sell your textbooks with detailed information
- **Make Offers** - Submit custom offers on listings
- **Messaging** - Communicate with buyers/sellers
- **Transaction History** - Track your purchases and sales

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** or **yarn** package manager

## Installation

### 1. Clone or Download the Project

```bash
cd textbook-marketplace
```

### 2. Install Dependencies

Install backend dependencies:
```bash
cd server
npm install
```

Install frontend dependencies:
```bash
cd ../client
npm install
```

### 3. Database Setup

Create the PostgreSQL database:
```bash
createdb textbook_marketplace
```

Run the schema to create tables:
```bash
psql -d textbook_marketplace -f server/db/schema.sql
```

Load seed data:
```bash
psql -d textbook_marketplace -f server/db/seed.sql
```

### 4. Environment Configuration

Create a `.env` file in the `server` directory:

```bash
cd server
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=textbook_marketplace
DB_PASSWORD=your_postgres_password
DB_PORT=5432
JWT_SECRET=your_secret_key_here_change_this
PORT=5000
```

**Important:** Change `JWT_SECRET` to a secure random string in production.

## Running the Application

You need to run both the backend server and frontend client.

### Terminal 1 - Backend Server

```bash
cd server
npm run dev
```

The backend API will run on `http://localhost:5000`

### Terminal 2 - Frontend Client

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:3000`

Open your browser and navigate to `http://localhost:3000`

## Test Users

The seed data includes test users you can use for demonstration:

| Email | Password | Name |
|-------|----------|------|
| sjohnson@asu.edu | password123 | Sarah Johnson |
| mchen@asu.edu | password123 | Michael Chen |
| erodriguez@asu.edu | password123 | Emily Rodriguez |
| dkim@asu.edu | password123 | David Kim |

## Project Structure

```
textbook-marketplace/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # Reusable components
│   │   ├── context/       # Auth context
│   │   ├── pages/         # Page components
│   │   └── App.jsx        # Main app component
│   └── package.json
├── server/                 # Express backend
│   ├── db/                # Database files
│   │   ├── index.js       # Database connection
│   │   ├── schema.sql     # Database schema
│   │   └── seed.sql       # Sample data
│   ├── middleware/        # Authentication middleware
│   ├── routes/            # API routes
│   └── server.js          # Main server file
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Listings
- `GET /api/listings` - Get all listings (with filters)
- `GET /api/listings/:id` - Get listing details
- `POST /api/listings` - Create listing
- `PUT /api/listings/:id` - Update listing
- `GET /api/listings/mine` - Get user's listings

### Offers
- `POST /api/offers` - Make an offer
- `GET /api/offers/mine` - Get user's offers
- `GET /api/offers/received` - Get offers on user's listings
- `PUT /api/offers/:id/accept` - Accept an offer
- `PUT /api/offers/:id/decline` - Decline an offer
- `PUT /api/offers/:id/withdraw` - Withdraw an offer

### Messages
- `GET /api/messages?listing_id=X` - Get messages for a listing
- `POST /api/messages` - Send a message

### Transactions
- `GET /api/transactions/mine` - Get user's transaction history

### Reference Data
- `GET /api/departments` - Get all departments
- `GET /api/courses` - Get all courses
- `GET /api/authors` - Get all authors
- `GET /api/books` - Search books
- `POST /api/books` - Create a new book

## Database Schema

Key tables:
- **Users** - User accounts with authentication
- **Book** - Textbook information
- **Listing** - Books for sale
- **Offer** - Price offers from buyers
- **Transaction** - Completed sales
- **Message** - Communication between users
- **Department** - Academic departments
- **Course** - University courses

## Technologies Used

### Frontend
- React 18
- React Router
- Tailwind CSS
- Axios
- Vite

### Backend
- Node.js
- Express
- PostgreSQL
- JWT (jsonwebtoken)
- bcrypt
- CORS

## Demo Flow

1. **Register/Login** - Create an account with an @asu.edu email or use a test account
2. **Browse Listings** - View available textbooks with filters
3. **View Details** - See full book information and seller details
4. **Make Offer** - Submit a price offer on a listing
5. **Message Seller** - Ask questions about the book
6. **Seller Actions** - Accept/decline offers, manage listings
7. **Transaction Complete** - View transaction history

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env` file
- Ensure database exists: `psql -l | grep textbook_marketplace`

### Port Already in Use
- Change PORT in `server/.env` for backend
- Change port in `client/vite.config.js` for frontend

### Module Not Found Errors
- Run `npm install` in both `client` and `server` directories
- Delete `node_modules` and reinstall if issues persist

## License

This project is for educational purposes as part of CSE 412 Database Systems course.

## Contributors

ASU CSE 412 Database Systems Project - Fall 2024
