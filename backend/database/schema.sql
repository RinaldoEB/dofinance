-- ============================================
-- Dofinance Database Schema (MySQL)
-- Run this script after creating the database
-- ============================================

CREATE DATABASE IF NOT EXISTS dofinance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dofinance;

-- -----------------------------------------------------
-- Table: users
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'IDR',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table: categories
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('income','expense') NOT NULL,
  color VARCHAR(20) DEFAULT '#3B82F6',
  icon VARCHAR(50) DEFAULT 'wallet',
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table: transactions
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  category_id INT NULL,
  type ENUM('income','expense') NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  description TEXT NULL,
  transaction_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table: budgets
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS budgets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Indexes
-- -----------------------------------------------------
CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_categories_type ON categories(type);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date);
CREATE INDEX idx_transactions_category ON transactions(category_id);
CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_budgets_category ON budgets(category_id);

-- -----------------------------------------------------
-- Seed: Default Categories (System, user_id = NULL)
-- -----------------------------------------------------
INSERT INTO categories (user_id, name, type, color, icon, is_default) VALUES
-- Income
(NULL, 'Gaji', 'income', '#10B981', 'arrow-up', TRUE),
(NULL, 'Freelance', 'income', '#10B981', 'briefcase', TRUE),
(NULL, 'Bonus', 'income', '#10B981', 'gift', TRUE),
(NULL, 'Investasi', 'income', '#10B981', 'trending-up', TRUE),
(NULL, 'Lainnya (Pemasukan)', 'income', '#10B981', 'plus', TRUE),
-- Expense
(NULL, 'Makanan & Minuman', 'expense', '#EF4444', 'shopping-bag', TRUE),
(NULL, 'Transportasi', 'expense', '#EF4444', 'car', TRUE),
(NULL, 'Perumahan', 'expense', '#EF4444', 'home', TRUE),
(NULL, 'Listrik, Air & Internet', 'expense', '#EF4444', 'plug', TRUE),
(NULL, 'Belanja', 'expense', '#EF4444', 'tag', TRUE),
(NULL, 'Kesehatan', 'expense', '#EF4444', 'heart', TRUE),
(NULL, 'Hiburan', 'expense', '#EF4444', 'film', TRUE),
(NULL, 'Pendidikan', 'expense', '#EF4444', 'book', TRUE),
(NULL, 'Lainnya (Pengeluaran)', 'expense', '#EF4444', 'plus', TRUE);

-- ============================================
-- End of schema
-- ============================================
