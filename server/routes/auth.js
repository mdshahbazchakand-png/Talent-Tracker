const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const dummyPasswordHash = bcrypt.hashSync('dummy-password', 10);

const session = (user) => ({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { name: user.name, email: user.email },
});

router.post('/register', async (req, res) => {
  const { name, email, password, code } = req.body || {};
  if (code !== process.env.SIGNUP_CODE) {
    return res.status(403).json({ message: 'Invalid signup code' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Password needs at least 8 characters' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const passwordMatches = await bcrypt.compare(password, user ? user.passwordHash : dummyPasswordHash);
  if (!user || !passwordMatches) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(session(user));
});

module.exports = router;
