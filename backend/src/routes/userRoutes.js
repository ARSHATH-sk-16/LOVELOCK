const express = require('express');

const router = express.Router();

const {
  registerUser,
  getUserProfile,
  updateUserProfile,
  findUserByPhone,
} = require('../controllers/userController');

router.post('/register', registerUser);

// Find a LOVELOCK user by mobile number
router.get('/phone/:phone_number', findUserByPhone);

router.get('/:id', getUserProfile);

router.put('/:id', updateUserProfile);

module.exports = router;