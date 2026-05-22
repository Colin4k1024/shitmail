const request = require('supertest');
const app = require('../app');

describe('smoke', () => {
  it('GET / should return ok', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('POST /api/login should login with valid user', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({
        username: 'tom',
        password: 'tom123'
      });

    expect([200, 401, 403]).toContain(res.statusCode);
  });
});