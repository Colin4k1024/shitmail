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