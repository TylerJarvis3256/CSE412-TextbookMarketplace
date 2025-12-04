# Quick Setup Guide

This guide will help you get the ASU Textbook Marketplace running on your local machine.

## Step-by-Step Setup

### 1. Install Prerequisites

Make sure you have installed:
- Node.js (v16+): https://nodejs.org/
- PostgreSQL (v12+): https://www.postgresql.org/download/

### 2. Create Database

Open a terminal and run:

```bash
createdb textbook_marketplace
```

If `createdb` is not found, you may need to use PostgreSQL through the application or pgAdmin.

### 3. Set Up Database Schema and Data

Navigate to the project directory and run:

```bash
# For Windows (Git Bash or WSL)
psql -d textbook_marketplace -f server/db/schema.sql
psql -d textbook_marketplace -f server/db/seed.sql

# If psql is not in PATH, use the full path, for example:
# "C:\Program Files\PostgreSQL\15\bin\psql" -d textbook_marketplace -f server/db/schema.sql
```

### 4. Install Dependencies

Install server dependencies:
```bash
cd server
npm install
cd ..
```

Install client dependencies:
```bash
cd client
npm install
cd ..
```

### 5. Configure Environment Variables

Edit `server/.env` file and update the database password:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=textbook_marketplace
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE
DB_PORT=5432
JWT_SECRET=asu_textbook_marketplace_secret_key_2024
PORT=5000
```

Replace `YOUR_POSTGRES_PASSWORD_HERE` with your actual PostgreSQL password.

### 6. Start the Application

You need TWO terminal windows:

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

You should see: `Server running on port 5000`

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

You should see: `Local: http://localhost:3000`

### 7. Access the Application

Open your browser and go to: **http://localhost:3000**

### 8. Login

Use one of the test accounts:

- Email: `sjohnson@asu.edu` Password: `password123`
- Email: `mchen@asu.edu` Password: `password123`
- Email: `erodriguez@asu.edu` Password: `password123`
- Email: `dkim@asu.edu` Password: `password123`

## Common Issues

### Database Connection Failed

**Problem:** Cannot connect to PostgreSQL

**Solutions:**
1. Make sure PostgreSQL service is running
2. Check your password in `server/.env`
3. Verify database exists: `psql -l | grep textbook`

### Port Already in Use

**Problem:** Port 5000 or 3000 is already taken

**Solution:**
- For backend: Change `PORT` in `server/.env`
- For frontend: Change `server.port` in `client/vite.config.js`

### Module Not Found

**Problem:** npm packages not found

**Solution:**
```bash
# Delete node_modules and reinstall
cd server
rm -rf node_modules
npm install

cd ../client
rm -rf node_modules
npm install
```

### CORS Errors

**Problem:** Frontend can't connect to backend

**Solution:** Make sure both servers are running and the backend URL in `client/src/api/client.js` matches your backend port.

## Need Help?

Check the main README.md for more detailed information.
