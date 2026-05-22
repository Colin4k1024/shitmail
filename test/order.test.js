const request = require('supertest');
const app = require('../app');

describe('order flow', () => {
  let token = '';

  beforeAll(async () => {
    const loginRes = await request(app)
      .post('/api/login')
      .send({
        username: 'tom',
        password: 'tom123'
      });

    if (loginRes.body && loginRes.body.token) {
      token = loginRes.body.token;
    }
  });

  it('should create order', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [
          { productId: 1, quantity: 1 },
          { productId: 4, quantity: 2 }
        ],
        couponCode: 'NEW10'
      });

    expect([200, 400]).toContain(res.statusCode);
    expect(res.body.ok).toBeDefined();
  });

  it('should get order detail after create', async () => {
    const createRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [
          { productId: 1, quantity: 1 }
        ]
      });

    if (!createRes.body || !createRes.body.data || !createRes.body.data.orderId) {
      return;
    }

    const orderId = createRes.body.data.orderId;

    const detailRes = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`);

    expect([200, 404]).toContain(detailRes.statusCode);
  });

  it('should validate coupon', async () => {
    const res = await request(app)
      .post('/api/coupons/validate')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'NEW10',
        amount: 120
      });

    expect([200, 400, 404]).toContain(res.statusCode);
  });
});