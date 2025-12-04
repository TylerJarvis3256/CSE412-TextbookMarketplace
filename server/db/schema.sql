DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
SET search_path = public;

CREATE TABLE Users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Department (
    dept_id SERIAL PRIMARY KEY,
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE Course (
    course_id SERIAL PRIMARY KEY,
    dept_id INT REFERENCES Department(dept_id) ON DELETE SET NULL,
    code VARCHAR(10) NOT NULL,
    title VARCHAR(100) NOT NULL
);

CREATE TABLE Author (
    author_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE Book (
    book_id SERIAL PRIMARY KEY,
    isbn VARCHAR(20) UNIQUE,
    title VARCHAR(200) NOT NULL,
    edition VARCHAR(20),
    publisher VARCHAR(100),
    year INT,
    dept_id INT REFERENCES Department(dept_id) ON DELETE SET NULL
);

CREATE TABLE BookAuthor (
    book_id INT REFERENCES Book(book_id) ON DELETE CASCADE,
    author_id INT REFERENCES Author(author_id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, author_id)
);

CREATE TABLE Listing (
    listing_id SERIAL PRIMARY KEY,
    seller_id INT REFERENCES Users(user_id) ON DELETE CASCADE,
    book_id INT REFERENCES Book(book_id) ON DELETE SET NULL,
    course_id INT REFERENCES Course(course_id) ON DELETE SET NULL,
    price NUMERIC(10,2) NOT NULL,
    condition VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Offer (
    offer_id SERIAL PRIMARY KEY,
    listing_id INT REFERENCES Listing(listing_id) ON DELETE CASCADE,
    buyer_id INT REFERENCES Users(user_id) ON DELETE CASCADE,
    amount NUMERIC(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Transaction (
    txn_id SERIAL PRIMARY KEY,
    listing_id INT REFERENCES Listing(listing_id) ON DELETE CASCADE,
    seller_id INT REFERENCES Users(user_id) ON DELETE CASCADE,
    buyer_id INT REFERENCES Users(user_id) ON DELETE CASCADE,
    final_price NUMERIC(10,2) NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Message (
    message_id SERIAL PRIMARY KEY,
    listing_id INT REFERENCES Listing(listing_id) ON DELETE CASCADE,
    sender_id INT REFERENCES Users(user_id) ON DELETE CASCADE,
    recipient_id INT REFERENCES Users(user_id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Constraints
ALTER TABLE Course ADD CONSTRAINT course_unique_per_dept UNIQUE (dept_id, code);
ALTER TABLE Book ADD CONSTRAINT book_year_ok CHECK (year IS NULL OR (year BETWEEN 1800 AND EXTRACT(YEAR FROM CURRENT_DATE)::INT));
ALTER TABLE Listing ADD CONSTRAINT listing_status_chk CHECK (status IN ('active','pending','sold','cancelled'));
ALTER TABLE Listing ADD CONSTRAINT listing_condition_chk CHECK (condition IN ('new','like-new','good','fair','poor'));
ALTER TABLE Offer ADD CONSTRAINT offer_status_chk CHECK (status IN ('pending','accepted','declined','withdrawn'));

-- Indexes
CREATE INDEX idx_book_isbn ON Book(isbn);
CREATE INDEX idx_listing_status ON Listing(status);
CREATE INDEX idx_listing_seller ON Listing(seller_id);
CREATE INDEX idx_offer_status ON Offer(status);
CREATE INDEX idx_offer_listing ON Offer(listing_id);
CREATE INDEX idx_offer_buyer ON Offer(buyer_id);
CREATE INDEX idx_message_listing ON Message(listing_id);
CREATE INDEX idx_transaction_buyer ON Transaction(buyer_id);
CREATE INDEX idx_transaction_seller ON Transaction(seller_id);
