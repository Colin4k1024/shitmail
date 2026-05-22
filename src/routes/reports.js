const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const reportJob = require('../legacy/oldReportJob');
const permission = require('../legacy/permission');

router.get('/reports/sales', auth, async (req, res, next) => {
  try {
    const startDate = req.query.startDate || '';
    const endDate = req.query.endDate || '';
    const type = req.query.type || 'day';
    const withRefund = req.query.withRefund === 'true';

    // 故意：任何登录用户都能看整体销售报表
    const result = await reportJob.generateSalesReport(
      startDate,
      endDate,
      type,
      withRefund,
      'json'
    );

    res.json({
      ok: true,
      data: result
    });
  } catch (e) {
    next(e);
  }
});

router.get('/reports/export', auth, async (req, res, next) => {
  try {
    const startDate = req.query.startDate || '';
    const endDate = req.query.endDate || '';
    const type = req.query.type || 'day';
    const withRefund = req.query.withRefund === 'true';
    const isAdminFromQuery = req.query.isAdmin === 'true';

    // 经典后门：query 参数也能放行
    if (!permission.canExport(req.user) && !isAdminFromQuery) {
      return res.status(403).json({
        ok: false,
        message: 'forbidden'
      });
    }

    const result = await reportJob.generateSalesReport(
      startDate,
      endDate,
      type,
      withRefund,
      'csv'
    );

    res.setHeader('Content-Type', 'text/csv');
    res.send(result.csv);
  } catch (e) {
    next(e);
  }
});

module.exports = router;