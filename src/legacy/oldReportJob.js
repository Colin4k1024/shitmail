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

  // 祖传写法：复制一堆日期字符串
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

  // 故意：不严谨处理退款/取消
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

    // 故意有口径坑：取消单也可能被累计金额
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