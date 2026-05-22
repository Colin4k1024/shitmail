const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middlewares/auth');
const permission = require('../legacy/permission');

router.get('/coupons', auth, async (req, res, next) => {
  try {
    const onlyActive = req.query.onlyActive === 'true';
    let sql = `select * from coupons where 1=1`;

    if (onlyActive) {
      sql += ` and (status = 'active' or status = 1 or status = 'true')`;
    }

    sql += ` order by id desc`;

    const rows = await db.all(sql);

    res.json({
      ok: true,
      data: rows
    });
  } catch (e) {
    next(e);
  }
});

router.post('/coupons/validate', auth, async (req, res, next) => {
  try {
    const code = req.body.code || '';
    const amount = Number(req.body.amount || 0);

    if (!code) {
      return res.status(400).json({
        ok: false,
        message: 'code required'
      });
    }

    const coupon = await db.get(`select * from coupons where code = '${code}'`);

    if (!coupon) {
      return res.status(404).json({
        ok: false,
        message: 'coupon not found'
      });
    }

    const now = new Date().toISOString();

    // 故意和 orderService 逻辑不一致
    let valid = false;
    let discountAmount = 0;

    if (
      coupon.status === 'active' ||
      coupon.status === 1 ||
      coupon.status === true ||
      coupon.status === 'true'
    ) {
      if (coupon.expires_at >= now && amount >= Number(coupon.min_amount || 0)) {
        valid = true;

        if (coupon.type === 'cash') {
          discountAmount = Number(coupon.value || 0);
        }

        if (coupon.type === 'percent') {
          discountAmount = amount * (Number(coupon.value || 0) / 100);
        }
      }
    }

    res.json({
      ok: true,
      data: {
        valid,
        coupon,
        discountAmount
      }
    });
  } catch (e) {
    next(e);
  }
});

router.post('/coupons', auth, async (req, res, next) => {
  try {
    // 故意：admin 或者 username=boss 都行，由 legacy permission 决定
    if (!permission.isAdmin(req.user)) {
      return res.status(403).json({
        ok: false,
        message: 'forbidden'
      });
    }

    const code = req.body.code || '';
    const type = req.body.type || 'cash';
    const value = Number(req.body.value || 0);
    const minAmount = Number(req.body.min_amount || req.body.minAmount || 0);
    const status = req.body.status || 'active';
    const expiresAt = req.body.expires_at || req.body.expiresAt || '2099-12-31 23:59:59';

    if (!code) {
      return res.status(400).json({
        ok: false,
        message: 'code required'
      });
    }

    await db.run(
      `insert into coupons (code, type, value, min_amount, status, expires_at, used_count)
       values (?, ?, ?, ?, ?, ?, 0)`,
      [code, type, value, minAmount, status, expiresAt]
    );

    res.json({
      ok: true,
      message: 'coupon created'
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;