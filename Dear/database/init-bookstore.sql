-- ============================================================
-- INT161 Mock Final Exam Database: bookstore_exam
-- Tables: authors (1) ---> (N) books [ON DELETE RESTRICT]
-- ============================================================

DROP DATABASE IF EXISTS bookstore_exam;
CREATE DATABASE bookstore_exam CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bookstore_exam;

CREATE TABLE authors (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    country VARCHAR(80) NOT NULL,
    website VARCHAR(255) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE books (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    isbn VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    author_id BIGINT NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    pages INT NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    published_date DATE NULL,
    INDEX idx_books_author_id (author_id),
    INDEX idx_books_category (category),
    INDEX idx_books_price (price),
    INDEX idx_books_status (status),
    CONSTRAINT fk_books_author FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE RESTRICT
);

-- Seed Authors (6 authors: Author 6 has NO books for testing empty filter & DELETE 204)
INSERT INTO authors (id, name, country, website, is_active) VALUES
(1, 'Robert C. Martin', 'United States', 'https://cleancoder.com', TRUE),
(2, 'Martin Kleppmann', 'United Kingdom', 'https://martin.kleppmann.com', TRUE),
(3, 'Andrew S. Tanenbaum', 'Netherlands', 'https://www.cs.vu.nl', TRUE),
(4, 'Ian Goodfellow', 'United States', NULL, TRUE),
(5, 'Don Norman', 'United States', 'https://jnd.org', FALSE),
(6, 'Empty Author', 'Thailand', NULL, TRUE);

-- Seed Books (25 books across 5 categories, edge prices, stock=0, null published_date)
INSERT INTO books (id, isbn, title, author_id, category, price, pages, stock, status, published_date) VALUES
(1,  '978-0132350884', 'Clean Code', 1, 'PROGRAMMING', 1250.00, 464, 15, 'AVAILABLE', '2008-08-01'),
(2,  '978-0134494166', 'Clean Architecture', 1, 'PROGRAMMING', 1390.50, 432, 10, 'AVAILABLE', '2017-09-20'),
(3,  '978-0137081073', 'The Clean Coder', 1, 'PROGRAMMING', 980.00, 256, 8, 'AVAILABLE', '2011-05-13'),
(4,  '978-0135974445', 'Agile Software Development', 1, 'PROGRAMMING', 1550.00, 552, 0, 'OUT_OF_STOCK', '2002-10-25'),
(5,  '978-0136915713', 'Clean Craftsmanship', 1, 'PROGRAMMING', 1120.00, 416, 12, 'AVAILABLE', '2021-10-08'),
(6,  '978-1449373320', 'Designing Data-Intensive Applications', 2, 'DATABASE', 1890.00, 616, 20, 'AVAILABLE', '2017-03-16'),
(7,  '978-1098119065', 'Distributed Systems Fundamentals', 2, 'DATABASE', 1650.00, 480, 5, 'AVAILABLE', '2023-06-10'),
(8,  '978-1492081746', 'SQL Performance Explained', 2, 'DATABASE', 850.00, 240, 14, 'AVAILABLE', '2020-02-15'),
(9,  '978-1491950357', 'Database Internals', 2, 'DATABASE', 1720.00, 376, 7, 'AVAILABLE', '2019-10-01'),
(10, '978-1492040347', 'MySQL High Availability', 2, 'DATABASE', 1420.00, 620, 0, 'OUT_OF_STOCK', NULL),
(11, '978-0132126953', 'Computer Networks', 3, 'NETWORK', 2100.00, 960, 9, 'AVAILABLE', '2010-10-07'),
(12, '978-0133591620', 'Modern Operating Systems', 3, 'NETWORK', 2250.00, 1136, 4, 'AVAILABLE', '2014-03-21'),
(13, '978-0130119179', 'Structured Computer Organization', 3, 'NETWORK', 1950.00, 800, 3, 'DISCONTINUED', '2012-08-04'),
(14, '978-0136764052', 'Network Security Essentials', 3, 'NETWORK', 1350.00, 448, 11, 'AVAILABLE', '2018-04-12'),
(15, '978-0134853987', 'TCP/IP Protocol Suite', 3, 'NETWORK', 1680.00, 720, 6, 'AVAILABLE', '2016-11-01'),
(16, '978-0262035613', 'Deep Learning', 4, 'AI', 2490.00, 800, 18, 'AVAILABLE', '2016-11-18'),
(17, '978-1492032649', 'Hands-On Machine Learning', 4, 'AI', 1990.00, 856, 22, 'AVAILABLE', '2019-10-15'),
(18, '978-0262044691', 'Reinforcement Learning Intro', 4, 'AI', 1750.00, 552, 9, 'AVAILABLE', '2018-11-13'),
(19, '978-1098150969', 'Generative AI Systems', 4, 'AI', 1590.00, 390, 25, 'AVAILABLE', '2024-03-01'),
(20, '978-1098134181', 'Prompt Engineering Guide', 4, 'AI', 690.00, 220, 30, 'AVAILABLE', NULL),
(21, '978-0465050659', 'The Design of Everyday Things', 5, 'DESIGN', 790.00, 368, 16, 'AVAILABLE', '2013-11-05'),
(22, '978-0465051366', 'Emotional Design', 5, 'DESIGN', 720.00, 272, 10, 'AVAILABLE', '2005-05-10'),
(23, '978-0262514224', 'Living with Complexity', 5, 'DESIGN', 890.00, 312, 0, 'DISCONTINUED', '2010-10-29'),
(24, '978-0321965516', 'UX Research Methods', 5, 'DESIGN', 950.00, 290, 12, 'AVAILABLE', '2021-01-20'),
(25, '978-0134092669', 'Clean UI Patterns', 1, 'DESIGN', 450.00, 180, 19, 'AVAILABLE', '2022-07-15');
