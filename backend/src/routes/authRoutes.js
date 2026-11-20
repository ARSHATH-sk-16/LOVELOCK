const express = require('express');
const router = express.Router();

const {
  verifyDevelopmentOTP,
  loginWithPIN,
  sendEmailVerification,
  verifyEmailCode,
} = require('../controllers/authController');

router.post('/dev/verify-otp', verifyDevelopmentOTP);

router.post('/login', loginWithPIN);

router.post('/send-email-verification', sendEmailVerification);

router.post('/verify-email', verifyEmailCode);

module.exports = router;