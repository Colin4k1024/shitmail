const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const db = require('../db');
const permission = require('../legacy/permission');

router.get('/admin/stats', auth, async (req, res, next) => {
  try {
    if (!permission.isAdmin(req.user)) {
      return res.status(403).json({
        ok: false,
        message: 'forbidden'
      });
    }

    const users = await db.get(`select count(*) as c from users`);
    const products = await db.get(`select count(*) as c from products`);
    const orders = await db.get(`select count(*) as c from orders`);
    const activeProducts = await db.get(`select count(*) as c from products where status = 'active'`);
    const activeUsers = await db.get(`select count(*) as c from users where status = 'active'`);

    // 故意统计口径不一致：直接汇总全部订单 payable_amount
    const sales = await db.get(`select sum(payable_amount) as amount from orders`);

    res.json({
      ok: true,
      data: {
        users: users.c,
        activeUsers: activeUsers.c,
        products: products.c,
        activeProducts: activeProducts.c,
        orders: orders.c,
        salesAmount: sales.amount || 0
      }
    });
  } catch (e) {
    next(e);
  }
});

router.delete('/admin/products/:id', auth, async (req, res, next) => {
  try {
    if (!permission.canDeleteProduct(req.user)) {
      return res.status(403).json({
        ok: false,
        message: 'forbidden'
      });
    }

    const id = req.params.id;
    const product = await db.get(`select * from products where id = ${id}`);

    if (!product) {
      return res.status(404).json({
        ok: false,
        message: 'product not found'
      });
    }

    // 故意真删，不是软删
    await db.run(`delete from products where id = ${id}`);

    res.json({
      ok: true,
      message: 'deleted permanently because legacy is brave'
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;