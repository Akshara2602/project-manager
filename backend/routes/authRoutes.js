const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const pool = require('../db');
const auth = require('../auth');

const router = express.Router();

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
router.use(limiter);

function makeToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

router.post('/register', async (req, res) => {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password)
      return res.status(400).json({ message: 'All fields required' });
    if (!email.includes('@'))
      return res.status(400).json({ message: 'Invalid email' });
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (full_name, email, password) VALUES ($1,$2,$3) RETURNING id, full_name, email',
      [full_name, email, hashed]
    );
    const user = result.rows[0];
    res.json({ token: makeToken(user), user });
  } catch (e) {
    if (e.code === '23505') return res.status(400).json({ message: 'Email already registered' });
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid email or password' });
    res.json({ token: makeToken(user), user: { id: user.id, full_name: user.full_name, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/logout', (req, res) => res.json({ message: 'Logged out' }));

router.get('/me', auth, async (req, res) => {
  const result = await pool.query('SELECT id, full_name, email FROM users WHERE id=$1', [req.user.id]);
  res.json(result.rows[0]);
});

module.exports = router;