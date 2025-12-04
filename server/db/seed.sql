-- Seed data for textbook marketplace demo
-- Password for all users: password123

-- Users (password_hash is bcrypt hash of "password123")
INSERT INTO Users (name, email, password_hash) VALUES
('Sarah Johnson', 'sjohnson@asu.edu', '$2b$10$.SXTVThO5tb/RzYUFTnaN.af6.JGkKhUL3GDNj1KNXD3i/78g5dPW'),
('Michael Chen', 'mchen@asu.edu', '$2b$10$.SXTVThO5tb/RzYUFTnaN.af6.JGkKhUL3GDNj1KNXD3i/78g5dPW'),
('Emily Rodriguez', 'erodriguez@asu.edu', '$2b$10$.SXTVThO5tb/RzYUFTnaN.af6.JGkKhUL3GDNj1KNXD3i/78g5dPW'),
('David Kim', 'dkim@asu.edu', '$2b$10$.SXTVThO5tb/RzYUFTnaN.af6.JGkKhUL3GDNj1KNXD3i/78g5dPW');

-- Departments
INSERT INTO Department (code, name) VALUES
('CSE', 'Computer Science and Engineering'),
('MAT', 'Mathematics'),
('ENG', 'English');

-- Courses
INSERT INTO Course (dept_id, code, title) VALUES
(1, '110', 'Principles of Programming'),
(1, '205', 'Object-Oriented Programming and Data Structures'),
(1, '310', 'Theoretical Computer Science'),
(1, '412', 'Database Management'),
(2, '210', 'Calculus I'),
(2, '343', 'Applied Linear Algebra'),
(3, '101', 'First-Year Composition'),
(3, '217', 'Introduction to Literature');

-- Authors
INSERT INTO Author (name) VALUES
('Thomas H. Cormen'),
('Charles E. Leiserson'),
('Ronald L. Rivest'),
('Clifford Stein'),
('Ramez Elmasri'),
('Shamkant B. Navathe'),
('Robert Sedgewick'),
('Kevin Wayne'),
('Brian W. Kernighan'),
('Dennis M. Ritchie');

-- Books
INSERT INTO Book (isbn, title, edition, publisher, year, dept_id) VALUES
('978-0262033848', 'Introduction to Algorithms', '3rd', 'MIT Press', 2009, 1),
('978-0133970777', 'Fundamentals of Database Systems', '7th', 'Pearson', 2015, 1),
('978-0321573513', 'Algorithms', '4th', 'Addison-Wesley', 2011, 1),
('978-0131103627', 'The C Programming Language', '2nd', 'Prentice Hall', 1988, 1),
('978-0321982384', 'Computer Science: An Overview', '13th', 'Pearson', 2018, 1),
('978-0134689517', 'Calculus: Early Transcendentals', '3rd', 'Pearson', 2018, 2),
('978-0134863689', 'Linear Algebra and Its Applications', '6th', 'Pearson', 2020, 2),
('978-0393938630', 'The Norton Anthology of American Literature', '10th', 'Norton', 2021, 3),
('978-0134685991', 'Database System Concepts', '7th', 'McGraw-Hill', 2019, 1),
('978-0134997834', 'Starting Out with Python', '5th', 'Pearson', 2021, 1);

-- Book Authors
INSERT INTO BookAuthor (book_id, author_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4),
(2, 5), (2, 6),
(3, 7), (3, 8),
(4, 9), (4, 10),
(5, 7),
(6, 7),
(7, 7),
(8, 8),
(9, 5),
(10, 7);

-- Listings
INSERT INTO Listing (seller_id, book_id, course_id, price, condition, status) VALUES
(1, 1, 3, 89.99, 'good', 'active'),
(1, 2, 4, 120.00, 'like-new', 'active'),
(2, 3, 2, 65.00, 'fair', 'active'),
(2, 4, 1, 45.00, 'good', 'active'),
(3, 5, 1, 75.00, 'new', 'active'),
(3, 6, 5, 95.00, 'like-new', 'active'),
(4, 7, 6, 88.00, 'good', 'active'),
(1, 8, 8, 55.00, 'fair', 'sold'),
(2, 9, 4, 110.00, 'like-new', 'active'),
(3, 10, 1, 80.00, 'new', 'active'),
(4, 1, 3, 75.00, 'fair', 'active'),
(1, 3, 2, 70.00, 'good', 'cancelled'),
(2, 6, 5, 100.00, 'new', 'active'),
(4, 2, 4, 115.00, 'good', 'pending');

-- Offers
INSERT INTO Offer (listing_id, buyer_id, amount, status) VALUES
(1, 2, 85.00, 'pending'),
(1, 3, 80.00, 'pending'),
(2, 4, 115.00, 'pending'),
(3, 1, 60.00, 'declined'),
(4, 3, 40.00, 'pending'),
(5, 4, 70.00, 'withdrawn'),
(6, 2, 90.00, 'pending'),
(8, 4, 50.00, 'accepted'),
(9, 1, 105.00, 'pending'),
(10, 2, 75.00, 'pending');

-- Transactions
INSERT INTO Transaction (listing_id, seller_id, buyer_id, final_price, date) VALUES
(8, 1, 4, 50.00, '2024-11-15'),
(12, 1, 3, 65.00, '2024-11-10'),
(14, 2, 1, 95.00, '2024-11-20');

-- Messages
INSERT INTO Message (listing_id, sender_id, recipient_id, body) VALUES
(1, 2, 1, 'Hi! Is this book still available?'),
(1, 1, 2, 'Yes it is! Are you interested?'),
(1, 2, 1, 'Great! Would you consider $85?'),
(2, 4, 1, 'Does this include the access code?'),
(2, 1, 4, 'No, the access code was already used, but the book is in excellent condition.'),
(3, 1, 2, 'Hi, what chapters does the highlighting cover?'),
(3, 2, 1, 'Mainly chapters 1-10, light highlighting with no writing.'),
(4, 3, 2, 'Is this the international edition?'),
(4, 2, 3, 'No, this is the US edition.'),
(6, 2, 3, 'When can I pick this up?'),
(6, 3, 2, 'I am on campus Mon-Wed-Fri. We can meet at the MU.'),
(8, 4, 1, 'Can we meet tomorrow at the library?'),
(8, 1, 4, 'Sure! See you at 2pm at Hayden Library entrance.'),
(9, 1, 2, 'Interested! Does it come with solutions manual?'),
(9, 2, 1, 'Yes, I have the PDF I can share.');
