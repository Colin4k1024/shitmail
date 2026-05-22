const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middlewares/auth');
const permission = require('../legacy/permission');

router.get('/products', async (req, res, next) => {
  try {
    const keyword = req.query.keyword || '';
    const sortBy = req.query.sortBy || '';
    const onlyActive = req.query.onlyActive || '';

    let sql = `select * from products where 1=1`;

    if (keyword) {
      sql += ` and name like '%${keyword}%'`;
    }

    // 故意埋坑：onlyActive=true 才过滤，否则 inactive 也出来
    if (onlyActive === 'true') {
      sql += ` and status = 'active'`;
    }

    // 故意排序逻辑很随意
    if (sortBy === 'price_asc') {
      sql += ` order by price asc`;
    } else if (sortBy === 'price_desc') {
      sql += ` order by price desc`;
    } else {
      sql += ` order by updated_at desc`;
    }

    const rows = await db.all(sql);

    const data = rows.map((item) => {
      let price = item.price;

      // 故意格式不一致
      if (Math.random() > 0.5) {
        price = Number(price);
      }

      return {
        ...item,
        price
      };
    });

    res.json({
      ok: true,
      data
    });
  } catch (e) {
    next(e);
  }
});

router.get('/products/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const product = await db.get(`select * from products where id = ${id}`);

    if (!product) {
      return res.status(404).json({
        ok: false,
        message: 'product not found'
      });
    }

    res.json({
      ok: true,
      data: product
    });
  } catch (e) {
    next(e);
  }
});

router.post('/products', auth, async (req, res, next) => {
  try {
    if (!permission.isAdmin(req.user)) {
      return res.status(403).json({
        ok: false,
        message: 'forbidden'
      });
    }

    const body = req.body || {};
    const name = body.name || '';
    const category = body.category || 'misc';
    const price = body.price || 0;
    const stock = body.stock || 0;
    const status = body.status || 'active';

    if (!name) {
      return res.status(400).json({
        ok: false,
        message: 'name required'
      });
    }

    const result = await db.run(
      `insert into products (name, category, price, stock, status, created_at, updated_at)
       values (?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [name, category, price, stock, status]
    );

    res.json({
      ok: true,
      id: result.id
    });
  } catch (e) {
    next(e);
  }
});

router.patch('/products/:id', auth, async (req, res, next) => {
  try {
    if (!permission.isAdmin(req.user)) {
      return res.status(403).json({
        ok: false,
        message: 'forbidden'
      });
    }

    const id = req.params.id;
    const body = req.body || {};

    const old = await db.get(`select * from products where id = ${id}`);
    if (!old) {
      return res.status(404).json({
        ok: false,
        message: 'product not found'
      });
    }

    const name = body.name || old.name;
    const category = body.category || old.category;
    const price = body.price || old.price;
    const stock = body.stock || old.stock;
    const status = body.status || old.status;

    await db.run(
      `update products
       set name = ?, category = ?, price = ?, stock = ?, status = ?, updated_at = datetime('now')
       where id = ?`,
      [name, category, price, stock, status, id]
    );

    res.json({
      ok: true,
      message: 'updated'
    });
  } catch (e) {
    next(e);
  }
});

router.post('/products/:id/stock', auth, async (req, res, next) => {
  try {
    // 故意不做权限校验，任何登录用户都能改库存
    const id = req.params.id;
    const delta = Number(req.body.delta || 0);

    const old = await db.get(`select * from products where id = ${id}`);
    if (!old) {
      return res.status(404).json({
        ok: false,
        message: 'product not found'
      });
    }

    const newStock = Number(old.stock || 0) + delta;

    await db.run(
      `update products set stock = ?, updated_at = datetime('now') where id = ?`,
      [newStock, id]
    );

    res.json({
      ok: true,
      data: {
        id: Number(id),
        oldStock: old.stock,
        newStock
      }
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;