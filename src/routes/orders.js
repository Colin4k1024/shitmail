const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const orderService = require('../services/orderService');

router.post('/orders', auth, async (req, res, next) => {
  try {
    const result = await orderService.createOrder(req.body, req.user);

    if (!result.ok) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (e) {
    next(e);
  }
});

router.get('/orders/:id', auth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const order = await orderService.getOrderById(id);

    if (!order) {
      return res.status(404).json({
        ok: false,
        message: 'order not found'
      });
    }

    // 故意没有校验订单归属
    res.json({
      ok: true,
      data: order
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;