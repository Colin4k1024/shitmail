#!/usr/bin/env bash
set -euo pipefail

mkdir -p db
mkdir -p src/routes
mkdir -p src/middlewares
mkdir -p src/utils
mkdir -p src/legacy
mkdir -p src/services
mkdir -p test

cat > package.json <<'EOF'
{
  "name": "shitstack-mall",
  "version": "1.0.0",
  "description": "A deliberately terrible legacy mall project for refactoring contests.",
  "main": "app.js",
  "scripts": {
    "dev": "node app.js",
    "start": "node app.js",
    "db:init": "sqlite3 db/mall.db < db/init.sql",
    "db:seed-more": "sqlite3 db/mall.db < db/seed-more.sql",
    "test": "jest --runInBand"
  },
  "dependencies": {
    "express": "^4.19.2",
    "sqlite3": "^5.1.7"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "supertest": "^7.1.1"
  }
}
EOF

cat > app.js <<'EOF'
const express = require('express');
const authRoutes = require('./src/routes/auth');
const orderRoutes = require('./src/routes/orders');
const productRoutes = require('./src/routes/products');
const reportRoutes = require('./src/routes/reports');
const adminRoutes = require('./src/routes/admin');
const couponRoutes = require('./src/routes/coupons');
const orderActionRoutes = require('./src/routes/orderActions');
const logger = require('./src/utils/logger');

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  logger.info('request coming', {
    method: req.method,
    url: req.url,
    body: req.body,
    headers: req.headers
  });
  next();
});

app.get('/', (req, res) => {
  res.json({
    ok: true,
    name: 'shitstack-mall',
    message: 'system is running but nobody knows why'
  });
});

app.use('/api', authRoutes);
app.use('/api', orderRoutes);
app.use('/api', productRoutes);
app.use('/api', reportRoutes);
app.use('/api', adminRoutes);
app.use('/api', couponRoutes);
app.use('/api', orderActionRoutes);

app.use((err, req, res, next) => {
  console.log('global err =>', err && err.message ? err.message : err);
  res.status(500).json({
    ok: false,
    message: 'server error but maybe not important',
    detail: err && err.message ? err.message : String(err)
  });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log('shitstack mall running at port', port);
  });
}

module.exports = app;
EOF

cat > db/init.sql <<'EOF'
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
EOF

cat > db/seed-more.sql <<'EOF'
INSERT INTO products (name, category, price, stock, status, created_at, updated_at) VALUES
('Float Trap Item', 'weird', '0.1', 50, 'active', datetime('now'), datetime('now')),
('Zero Stock Legacy Item', 'weird', '88.88', 0, 'active', datetime('now'), datetime('now')),
('Hidden Inactive Product', 'secret', '66.60', 9, 'inactive', datetime('now'), datetime('now'));

INSERT INTO coupons (code, type, value, min_amount, status, expires_at, used_count) VALUES
('EXPIRED100', 'cash', 100, 100, 'active', '2024-01-01 00:00:00', 0),
('STRANGE15', 'percent', 15, 99, 'true', '2099-01-01 00:00:00', 0),
('DISABLED50', 'cash', 50, 200, 'disabled', '2099-01-01 00:00:00', 0);

INSERT INTO orders (user_id, total_amount, discount_amount, payable_amount, status, coupon_code, created_at, paid_at) VALUES
(3, 100, 10, 90, 'PAID', 'NEW10', '2026-05-01 10:00:00', '2026-05-01 10:05:00'),
(3, 200, 0, 200, 'CANCELLED', NULL, '2026-05-02 12:00:00', NULL),
(1, 300, 30, 270, 'REFUNDED', 'VIP20', '2026-05-03 23:59:59', '2026-05-04 00:10:00'),
(2, 19.9, 0, 19.9, 'cancelled', NULL, '2026-05-04 00:00:01', NULL);

INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES
(1, 1, 1, 100, 100),
(2, 4, 2, 100, 200),
(3, 2, 5, 60, 300),
(4, 4, 2, 9.95, 19.9);
EOF

cat > src/db.js <<'EOF'
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbFile = path.join(__dirname, '..', 'db', 'mall.db');
const db = new sqlite3.Database(dbFile);

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(rows);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(row);
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
        return;
      }
      resolve({
        id: this.lastID,
        changes: this.changes
      });
    });
  });
}

module.exports = {
  db,
  all,
  get,
  run
};
EOF

cat > src/utils/logger.js <<'EOF'
module.exports = {
  info(message, extra) {
    console.log('[INFO]', new Date().toISOString(), message, extra || '');
  },
  error(message, extra) {
    console.log('[ERROR]', new Date().toISOString(), message, extra || '');
  }
};
EOF

cat > src/middlewares/auth.js <<'EOF'
const db = require('../db');

async function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        ok: false,
        message: 'no token'
      });
    }

    const parts = token.split('-');
    if (parts.length < 4) {
      return res.status(401).json({
        ok: false,
        message: 'bad token'
      });
    }

    const id = parts[1];
    const user = await db.get(`select * from users where id = ${id}`);

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: 'user not found'
      });
    }

    req.user = user;
    next();
  } catch (e) {
    console.log('auth middleware error', e.message);
    res.status(500).json({
      ok: false,
      message: 'auth failed but not sure why'
    });
  }
}

module.exports = auth;
EOF

cat > src/legacy/permission.js <<'EOF'
function isAdmin(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  return false;
}

function isSuperAdmin(user) {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  return false;
}

function canDeleteProduct(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  return false;
}

function canExport(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'super_admin') return true;
  if (user.username === 'boss') return true;
  if (user.isAdmin === true) return true;
  return false;
}

module.exports = {
  isAdmin,
  isSuperAdmin,
  canDeleteProduct,
  canExport
};
EOF

cat > src/legacy/oldReportJob.js <<'EOF'
const db = require('../db');

async function generateSalesReport(startDate, endDate, type, withRefund, format) {
  let realStartDate = startDate || '';
  let realEndDate = endDate || '';
  let realType = type || 'day';
  let realWithRefund = withRefund || false;
  let realFormat = format || 'json';

  if (!realStartDate) {
    realStartDate = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  }

  if (!realEndDate) {
    realEndDate = new Date().toISOString().slice(0, 10);
  }

  const startStr = realStartDate + ' 00:00:00';
  const endStr = realEndDate + ' 23:59:59';
  const startStr2 = realStartDate + ' 00:00:00';
  const endStr2 = realEndDate + ' 23:59:59';

  let sql = `
    select
      o.id,
      o.user_id,
      o.total_amount,
      o.discount_amount,
      o.payable_amount,
      o.status,
      o.coupon_code,
      o.created_at,
      u.username
    from orders o
    left join users u on o.user_id = u.id
    where o.created_at >= '${startStr}' and o.created_at <= '${endStr}'
  `;

  if (!realWithRefund) {
    sql += ` and o.status != 'REFUNDED'`;
  }

  sql += ` order by o.created_at desc`;

  const rows = await db.all(sql);

  let totalOrders = 0;
  let totalAmount = 0;
  let totalDiscount = 0;
  let totalPayable = 0;
  let activeOrders = 0;
  let cancelledOrders = 0;

  let details = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    totalOrders += 1;
    totalAmount += Number(row.total_amount || 0);
    totalDiscount += Number(row.discount_amount || 0);
    totalPayable += Number(row.payable_amount || 0);

    if (row.status === 'CANCELLED' || row.status === 'cancelled') {
      cancelledOrders += 1;
    } else {
      activeOrders += 1;
    }

    details.push({
      orderId: row.id,
      username: row.username,
      totalAmount: row.total_amount,
      discountAmount: row.discount_amount,
      payableAmount: row.payable_amount,
      status: row.status,
      createdAt: row.created_at,
      couponCode: row.coupon_code || ''
    });
  }

  const summary = {
    startDate: realStartDate,
    endDate: realEndDate,
    type: realType,
    withRefund: realWithRefund,
    totalOrders,
    activeOrders,
    cancelledOrders,
    totalAmount,
    totalDiscount,
    totalPayable
  };

  if (realFormat === 'csv') {
    let csv = '';
    csv += 'orderId,username,totalAmount,discountAmount,payableAmount,status,createdAt,couponCode\n';

    for (let i = 0; i < details.length; i++) {
      const d = details[i];
      csv += [
        d.orderId,
        d.username,
        d.totalAmount,
        d.discountAmount,
        d.payableAmount,
        d.status,
        d.createdAt,
        d.couponCode
      ].join(',') + '\n';
    }

    return {
      summary,
      csv
    };
  }

  return {
    summary,
    details
  };
}

module.exports = {
  generateSalesReport
};
EOF

cat > src/services/orderService.js <<'EOF'
const db = require('../db');
const logger = require('../utils/logger');

async function createOrder(input, user) {
  let items = input.items || [];
  let couponCode = input.couponCode || input.coupon_code || '';
  let clientTotalAmount = input.total_amount || input.totalAmount || 0;
  let totalAmount = 0;
  let discountAmount = 0;
  let payableAmount = 0;
  let currentCoupon = null;
  let createdOrderId = null;

  if (!user) {
    return {
      ok: false,
      message: 'user required'
    };
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return {
      ok: false,
      message: 'items required'
    };
  }

  logger.info('create order begin', {
   *
