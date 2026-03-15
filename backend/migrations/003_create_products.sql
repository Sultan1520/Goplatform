-- Migration: Create products table
CREATE TABLE IF NOT EXISTS products (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255)     NOT NULL,
    description TEXT             NOT NULL DEFAULT '',
    price       NUMERIC(10, 2)   NOT NULL CHECK (price > 0),
    image_url   TEXT             NOT NULL DEFAULT '',
    stock       INT              NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category_id BIGINT           REFERENCES categories(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_name ON products USING gin(to_tsvector('english', name));
