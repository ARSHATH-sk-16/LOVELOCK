
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./config/database');
const userRoutes = require('./routes/userRoutes');
const partnerRoutes = require('./routes/partnerRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/messages', messageRoutes);

// Backend welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'LOVELOCK Backend is running! ❤️',
    status: 'success',
  });
});

// API health check
app.get('/api/health', (req, res) => {
  res.json({
    message: 'LOVELOCK API is healthy',
    status: 'OK',
  });
});

// Database connection test
app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');

    res.json({
      message: 'LOVELOCK database connected successfully! ❤️',
      databaseTime: result.rows[0].now,
      status: 'success',
    });
  } catch (error) {
    console.error('Database test failed:', error.message);

    res.status(500).json({
      message: 'Database connection failed',
      error: error.message,
      status: 'error',
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`LOVELOCK server running on port ${PORT}`);
});
