-- DiDixCZAR, PostgreSQL 15 or newer. Load it with:  npm run db:setup
-- The app fills an empty database with the starting products the first time it runs.

CREATE TABLE IF NOT EXISTS categories (
    name     TEXT PRIMARY KEY CHECK (name <> ''),
    position INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id          TEXT PRIMARY KEY,
    slug        TEXT    NOT NULL UNIQUE,
    name        TEXT    NOT NULL,
    category    TEXT    NOT NULL REFERENCES categories (name),
    price       INTEGER NOT NULL CHECK (price > 0),
    sale_price  INTEGER CHECK (sale_price >= 0 AND sale_price < price),
    stock       INTEGER NOT NULL CHECK (stock >= 0),
    badge       TEXT,
    featured    BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT    NOT NULL DEFAULT '',
    details     TEXT[]  NOT NULL DEFAULT '{}',
    sizes       TEXT[]  NOT NULL DEFAULT '{}',
    turns       BOOLEAN NOT NULL DEFAULT FALSE,
    image       TEXT,
    position    INTEGER NOT NULL,
    created_at  DATE    NOT NULL DEFAULT CURRENT_DATE,
    removed_at  TIMESTAMPTZ              -- old orders still point at a product after it leaves the store
);

CREATE TABLE IF NOT EXISTS campaigns (
    id       TEXT PRIMARY KEY,
    title    TEXT NOT NULL,
    text     TEXT NOT NULL,
    category TEXT NOT NULL,
    ends_at  DATE NOT NULL,
    position INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    code     TEXT PRIMARY KEY,
    at       TIMESTAMPTZ NOT NULL,
    name     TEXT    NOT NULL,
    phone    TEXT    NOT NULL CHECK (phone ~ '^01[3-9][0-9]{8}$'),
    address  TEXT    NOT NULL,
    zone     TEXT    NOT NULL CHECK (zone IN ('dhaka', 'outside')),
    payment  TEXT    NOT NULL,
    subtotal INTEGER NOT NULL,
    delivery INTEGER NOT NULL CHECK (delivery >= 0),
    total    INTEGER NOT NULL CHECK (total = subtotal + delivery)
);
CREATE INDEX IF NOT EXISTS orders_newest ON orders (at DESC);

-- name and price are copies: an old order must not change when the product does.
CREATE TABLE IF NOT EXISTS order_lines (
    order_code TEXT    NOT NULL REFERENCES orders (code) ON DELETE CASCADE,
    position   INTEGER NOT NULL,
    product_id TEXT    NOT NULL REFERENCES products (id),
    name       TEXT    NOT NULL,
    price      INTEGER NOT NULL CHECK (price >= 0),
    quantity   INTEGER NOT NULL CHECK (quantity > 0),
    size       TEXT    NOT NULL,
    finish     JSONB,
    PRIMARY KEY (order_code, position)
);

CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY CHECK (key IN ('cash', 'resources')),
    value JSONB NOT NULL
);
