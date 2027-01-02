-- Dofinance D1 Migration 0002: Seed default categories
-- Same 15 default categories from backend/database/schema.sql
-- user_id = NULL means system default (visible to all users)

INSERT INTO categories (user_id, name, type, color, icon, is_default) VALUES
-- Income
(NULL, 'Gaji', 'income', '#10B981', 'arrow-up', 1),
(NULL, 'Freelance', 'income', '#10B981', 'briefcase', 1),
(NULL, 'Bonus', 'income', '#10B981', 'gift', 1),
(NULL, 'Investasi', 'income', '#10B981', 'trending-up', 1),
(NULL, 'Lainnya (Pemasukan)', 'income', '#10B981', 'plus', 1),
-- Expense
(NULL, 'Makanan & Minuman', 'expense', '#EF4444', 'shopping-bag', 1),
(NULL, 'Transportasi', 'expense', '#EF4444', 'car', 1),
(NULL, 'Perumahan', 'expense', '#EF4444', 'home', 1),
(NULL, 'Listrik, Air & Internet', 'expense', '#EF4444', 'plug', 1),
(NULL, 'Belanja', 'expense', '#EF4444', 'tag', 1),
(NULL, 'Kesehatan', 'expense', '#EF4444', 'heart', 1),
(NULL, 'Hiburan', 'expense', '#EF4444', 'film', 1),
(NULL, 'Pendidikan', 'expense', '#EF4444', 'book', 1),
(NULL, 'Lainnya (Pengeluaran)', 'expense', '#EF4444', 'plus', 1);
