DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS coupons;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS order_items;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  password TEXT,
  role TEXT,
  status TEXT,
  created_at TEXT,
  last_login_at TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  category TEXT,
  price TEXT,
  stock INTEGER,
  status TEXT,
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT,
  type TEXT,
  value REAL,
  min_amount REAL,
  status TEXT,
  expires_at TEXT,
  used_count INTEGER DEFAULT 0
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  total_amount REAL,
  discount_amount REAL,
  payable_amount REAL,
  status TEXT,
  coupon_code TEXT,
  created_at TEXT,
  paid_at TEXT
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER,
  product_id INTEGER,
  quantity INTEGER,
  unit_price REAL,
  subtotal REAL
);

INSERT INTO users (username, password, role, status, created_at, last_login_at) VALUES
('admin', '123456', 'admin', 'active', datetime('now'), NULL),
('boss', 'boss123', 'super_admin', 'active', datetime('now'), NULL),
('tom', 'tom123', 'user', 'active', datetime('now'), NULL),
('jerry', 'jerry123', 'user', 'disabled', datetime('now'), NULL);

INSERT INTO products (name, category, price, stock, status, created_at, updated_at) VALUES
('Mechanical Keyboard', 'device', '199.90', 10, 'active', datetime('now'), datetime('now')),
('Gaming Mouse', 'device', '59.90', 3, 'active', datetime('now'), datetime('now')),
('Old Monitor', 'device', '300', 0, 'inactive', datetime('now'), datetime('now')),
('USB Cable', 'accessory', '9.9', 100, 'active', datetime('now'), datetime('now'));

INSERT INTO coupons (code, type, value, min_amount, status, expires_at, used_count) VALUES
('NEW10', 'cash', 10, 100, 'active', '2099-12-31 23:59:59', 0),
('VIP20', 'percent', 20, 200, 'active', '2099-12-31 23:59:59', 0),
('OLD5', 'cash', 5, 50, 'active', '2020-01-01 00:00:00', 0);