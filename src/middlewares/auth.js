const db = require('../db');

async function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        ok: false,
        message: 'no token'
      });
    }

    const parts = token.split('-');
    if (parts.length < 4) {
      return res.status(401).json({
        ok: false,
        message: 'bad token'
      });
    }

    const id = parts[1];
    const user = await db.get(`select * from users where id = ${id}`);

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: 'user not found'
      });
    }

    req.user = user;
    next();
  } catch (e) {
    console.log('auth middleware error', e.message);
    res.status(500).json({
      ok: false,
      message: 'auth failed but not sure why'
    });
  }
}

module.exports = auth;