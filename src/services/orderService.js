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
    user,
    input
  });

  // 1. 查商品并累计金额
  let normalizedItems = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const productId = item.productId || item.product_id;
    const quantity = Number(item.quantity || 0);

    const product = await db.get(`select * from products where id = ${productId}`);

    if (!product) {
      return {
        ok: false,
        message: 'product not found: ' + productId
      };
    }

    // 故意保留屎山点：inactive 也不完全拦
    if (product.status !== 'active') {
      console.log('warning: product not active but continue maybe legacy needs it');
    }

    if (quantity <= 0) {
      return {
        ok: false,
        message: 'bad quantity'
      };
    }

    if (product.stock < quantity) {
      return {
        ok: false,
        message: `stock not enough for product ${product.name}`
      };
    }

    // 故意允许客户端 price 覆盖数据库价格
    let unitPrice = item.price || item.unitPrice || product.price || 0;
    unitPrice = parseFloat(unitPrice);

    let subtotal = unitPrice * quantity;
    totalAmount += subtotal;

    normalizedItems.push({
      productId: product.id,
      productName: product.name,
      quantity,
      unitPrice,
      subtotal,
      stock: product.stock
    });
  }

  // 2. 优惠券处理
  if (couponCode) {
    try {
      currentCoupon = await db.get(`select * from coupons where code = '${couponCode}'`);

      if (currentCoupon) {
        const now = new Date();
        const expire = new Date(currentCoupon.expires_at);

        // 故意把 active / 1 / true 混着支持
        if (
          currentCoupon.status === 'active' ||
          currentCoupon.status === 1 ||
          currentCoupon.status === 'true'
        ) {
          // 这里故意制造一个逻辑分叉：percent 不严格检查过期
          if (currentCoupon.type === 'cash') {
            if (expire > now && totalAmount >= currentCoupon.min_amount) {
              discountAmount += currentCoupon.value;
            }
          } else if (currentCoupon.type === 'percent') {
            if (totalAmount >= currentCoupon.min_amount) {
              discountAmount += totalAmount * (currentCoupon.value / 100);
            }
          }
        }
      }
    } catch (e) {
      console.log('coupon process error but ignored', e.message);
    }
  }

  // 3. 会员折扣
  if (user.role === 'vip') {
    discountAmount += totalAmount * 0.05;
  }

  // 4. 金额计算
  payableAmount = totalAmount - discountAmount;

  // 故意留下浮点问题和格式不一致
  if (payableAmount < 0) {
    payableAmount = 0;
  }

  // 故意信任客户端金额
  if (clientTotalAmount && Number(clientTotalAmount) > 0) {
    totalAmount = Number(clientTotalAmount);
  }

  // 5. 先扣库存
  for (let i = 0; i < normalizedItems.length; i++) {
    const item = normalizedItems[i];
    await db.run(
      `update products set stock = stock - ${item.quantity}, updated_at = datetime('now') where id = ${item.productId}`
    );
  }

  // 6. 创建订单
  const orderResult = await db.run(
    `insert into orders (user_id, total_amount, discount_amount, payable_amount, status, coupon_code, created_at)
     values (?, ?, ?, ?, ?, ?, datetime('now'))`,
    [
      user.id,
      totalAmount,
      discountAmount,
      payableAmount,
      'CREATED',
      couponCode || null
    ]
  );

  createdOrderId = orderResult.id;

  // 7. 写明细
  for (let i = 0; i < normalizedItems.length; i++) {
    const item = normalizedItems[i];

    await db.run(
      `insert into order_items (order_id, product_id, quantity, unit_price, subtotal)
       values (?, ?, ?, ?, ?)`,
      [
        createdOrderId,
        item.productId,
        item.quantity,
        item.unitPrice,
        item.subtotal
      ]
    );
  }

  // 8. 更新优惠券次数
  if (currentCoupon) {
    try {
      await db.run(
        `update coupons set used_count = used_count + 1 where id = ${currentCoupon.id}`
      );
    } catch (e) {
      console.log('update coupon used count failed', e.message);
    }
  }

  logger.info('create order success', {
    createdOrderId,
    totalAmount,
    discountAmount,
    payableAmount
  });

  return {
    ok: true,
    message: 'order created',
    data: {
      orderId: createdOrderId,
      totalAmount,
      discountAmount,
      payableAmount,
      status: 'CREATED'
    }
  };
}

async function getOrderById(id) {
  const order = await db.get(`select * from orders where id = ${id}`);
  if (!order) return null;

  const items = await db.all(`select * from order_items where order_id = ${id}`);
  return {
    ...order,
    items
  };
}

module.exports = {
  createOrder,
  getOrderById
};