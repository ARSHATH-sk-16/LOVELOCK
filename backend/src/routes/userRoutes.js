const express = require('express');
const router = express.Router();

const {
  registerUser,
  getUserProfile,
  updateUserProfile,
  findUserByPhone,
  deleteUserAccount,
} = require('../controllers/userController');

const authenticateToken = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.get('/phone/:phone_number', findUserByPhone);

router.delete('/account', authenticateToken, deleteUserAccount);

router.get('/:id', authenticateToken, getUserProfile);
router.put('/:id', authenticateToken, updateUserProfile);

module.exports = router;