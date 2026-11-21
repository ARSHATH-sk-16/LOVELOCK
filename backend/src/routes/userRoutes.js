
const express = require('express');
const router = express.Router();

const {
  registerUser,
  getUserProfile,
  updateUserProfile,
  findUserByPhone,
} = require('../controllers/userController');

const authenticateToken = require('../middleware/authMiddleware');

router.post('/register', registerUser);

// Find a LOVELOCK user by mobile number
router.get('/phone/:phone_number', findUserByPhone);

// Protected profile routes
router.get('/:id', authenticateToken, getUserProfile);

router.put('/:id', authenticateToken, updateUserProfile);

module.exports = router;
