
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null;

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Access denied. Authentication token required.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const result = await pool.query(
      `SELECT id
       FROM users
       WHERE id = $1
         AND is_active = TRUE`,
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Your account is no longer active. Please log in again.',
      });
    }

    req.user = {
      id: decoded.userId,
    };

    next();

  } catch (error) {
    console.error('Authentication error:', error.message);

    return res.status(401).json({
      status: 'error',
      message: 'Invalid authentication or account unavailable.',
    });
  }
};

module.exports = authenticateToken;
