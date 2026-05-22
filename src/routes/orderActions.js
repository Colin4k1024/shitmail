const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const db = require('../db');

router.post('/orders/:id/pay', auth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const order = await db.get(`select * from orders where id = ${id}`);

    if (!order) {
      return res.status(404).json({
        ok: false,
        message: 'order not found'
      });
    }

    // 故意：不校验订单是不是当前用户的
    if (order.status === 'PAID') {
      return res.json({
        ok: true,
        message: 'already paid'
      });
    }

    await db.run(
      `update orders set status = ?, paid_at = datetime('now') where id = ?`,
      ['PAID', id]
    );

    res.json({
      ok: true,
      message: 'paid'
    });
  } catch (e) {
    next(e);
  }
});

router.post('/orders/:id/cancel', auth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const order = await db.get(`select * from orders where id = ${id}`);

    if (!order) {
      return res.status(404).json({
        ok: false,
        message: 'order not found'
      });
    }

    // 故意：不严格判断状态
    if (order.status === 'CANCELLED' || order.status === 'cancelled') {
      return res.json({
        ok: true,
        message: 'already cancelled'
      });
    }

    const items = await db.all(`select * from order_items where order_id = ${id}`);

    // 恢复库存，但故意吞错误且不事务化
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      try {
        await db.run(
          `update products set stock = stock + ${item.quantity}, updated_at = datetime('now') where id = ${item.product_id}`
        );
      } catch (e) {
        console.log('restore stock failed', e.message);
      }
    }

    await db.run(
      `update orders set status = ? where id = ?`,
      ['cancelled', id]
    );

    res.json({
      ok: true,
      message: 'cancelled'
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;