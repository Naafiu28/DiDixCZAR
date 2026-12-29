-- DiDixCZAR — PostgreSQL 15+ Relational Schema
CREATE TABLE IF NOT EXISTS categories (
    id   SERIAL PRIMARY KEY,
    slug VARCHAR(80) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
    id             VARCHAR(64) PRIMARY KEY,
    slug           VARCHAR(160) NOT NULL UNIQUE,
    name           VARCHAR(200) NOT NULL,
    description    TEXT NOT NULL DEFAULT '',
    price          INTEGER NOT NULL CHECK (price >= 0),
    discount_price INTEGER CHECK (discount_price IS NULL OR discount_price >= 0),
    stock          INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    badge          VARCHAR(40),
    featured       BOOLEAN NOT NULL DEFAULT FALSE,
    image          TEXT NOT NULL,
    category_id    INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campaigns (
    id           VARCHAR(64) PRIMARY KEY,
    slug         VARCHAR(120) NOT NULL UNIQUE,
    title        VARCHAR(160) NOT NULL,
    subtitle     TEXT NOT NULL,
    discount_tag VARCHAR(40) NOT NULL,
    active       BOOLEAN NOT NULL DEFAULT TRUE,
    ends_at      TIMESTAMPTZ NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id             VARCHAR(64) PRIMARY KEY,
    order_code     VARCHAR(32) NOT NULL UNIQUE,
    customer_name  VARCHAR(160) NOT NULL,
    phone          VARCHAR(40) NOT NULL,
    address        TEXT NOT NULL,
    delivery_zone  VARCHAR(32) NOT NULL,
    payment_method VARCHAR(60) NOT NULL,
    subtotal       INTEGER NOT NULL CHECK (subtotal >= 0),
    shipping_fee   INTEGER NOT NULL CHECK (shipping_fee >= 0),
    total_amount   INTEGER NOT NULL CHECK (total_amount >= 0),
    status         VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
    id         SERIAL PRIMARY KEY,
    order_id   VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    title      VARCHAR(200) NOT NULL,
    unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
    quantity   INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS site_settings (
    key        VARCHAR(80) PRIMARY KEY,
    value_json JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);
CREATE INDEX IF NOT EXISTS idx_orders_status     ON orders(status);
