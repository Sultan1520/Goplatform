-- Seed: Insert initial data for development

-- Admin user (password: admin123)
INSERT INTO users (name, email, password_hash, role) VALUES
    ('Admin', 'admin@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Categories
INSERT INTO categories (name) VALUES
    ('Electronics'),
    ('Clothing'),
    ('Books'),
    ('Home & Garden'),
    ('Sports')
ON CONFLICT (name) DO NOTHING;

-- Products
INSERT INTO products (name, description, price, image_url, stock, category_id) VALUES
    ('iPhone 15 Pro', 'Latest Apple smartphone with titanium design', 999.99, 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500', 50, 1),
    ('MacBook Air M2', 'Thin and powerful laptop', 1299.99, 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500', 30, 1),
    ('Sony WH-1000XM5', 'Premium noise-cancelling headphones', 349.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', 100, 1),
    ('Nike Air Max 270', 'Comfortable running shoes', 129.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', 200, 2),
    ('Levi''s 501 Jeans', 'Classic straight fit jeans', 59.99, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', 150, 2),
    ('Clean Code', 'A Handbook of Agile Software Craftsmanship by Robert C. Martin', 34.99, 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=500', 80, 3),
    ('The Pragmatic Programmer', '20th Anniversary Edition', 44.99, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 60, 3),
    ('Coffee Maker Pro', 'Brew the perfect cup every morning', 79.99, 'https://images.unsplash.com/photo-1520970014086-2208d157c9e2?w=500', 40, 4),
    ('Yoga Mat Premium', 'Non-slip exercise mat', 39.99, 'https://images.unsplash.com/photo-1601925228440-aa6b2d29e9b9?w=500', 120, 5),
    ('Dumbbell Set 20kg', 'Adjustable weight dumbbell set', 89.99, 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500', 75, 5);
