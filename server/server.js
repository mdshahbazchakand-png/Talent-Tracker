require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const requireAuth = require('./middleware/auth');

if (!process.env.JWT_SECRET || !process.env.SIGNUP_CODE) {
  console.error('Set JWT_SECRET and SIGNUP_CODE in .env');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', requireAuth, require('./routes/jobs'));
app.use('/api/candidates', requireAuth, require('./routes/candidates'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler: Express 5 sends errors from async routes here
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'This record already exists' });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`API running on port ${port}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
