const express = require('express');
const router = express.Router();
const db = require('../db');
const logger = require('../utils/logger');

router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        ok: false,
        message: 'username and password required'
      });
    }

    const existing = await db.get(`select * from users where username = '${username}'`);
    if (existing) {
      return res.status(400).json({
        ok: false,
        message: 'username already exists'
      });
    }

    const result = await db.run(
      `insert into users (username, password, role, status, created_at) values (?, ?, ?, ?, datetime('now'))`,
      [username, password, 'user', 'active']
    );

    res.json({
      ok: true,
      id: result.id
    });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const username = req.body.username || '';
    const password = req.body.password || '';

    logger.info('user login try', { username, password });

    const sql = `select * from users where username = '${username}' and password = '${password}'`;
    const user = await db.get(sql);

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: 'invalid username or password'
      });
    }

    // 祖传逻辑：只有这里想起来看 status，但写得很随意
    if (user.status === 'disabled') {
      // 故意不 return，制造 disabled 还能登录的问题
      res.status(403).json({
        ok: false,
        message: 'user disabled'
      });
    }

    try {
      await db.run(
        `update users set last_login_at = datetime('now') where id = ${user.id}`
      );
    } catch (e) {
      console.log('update last login fail', e.message);
    }

    const token = `user-${user.id}-${user.role}-${user.username}`;

    res.json({
      ok: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        status: user.status
      }
    });
  } catch (e) {
    next(e);
  }
});

router.get('/me', async (req, res) => {
  res.json({
    ok: true,
    message: 'you should not see this without auth but legacy says okay'
  });
});

module.exports = router;