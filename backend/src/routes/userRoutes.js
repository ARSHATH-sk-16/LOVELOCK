
const express = require('express');

const router = express.Router();

const {
  registerUser,
  getUserProfile,
  updateUserProfile,
} = require('../controllers/userController');

router.post('/register', registerUser);

router.get('/:id', getUserProfile);

router.put('/:id', updateUserProfile);

module.exports = router;
