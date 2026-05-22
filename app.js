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