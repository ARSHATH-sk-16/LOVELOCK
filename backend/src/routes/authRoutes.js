const express = require('express');
const router = express.Router();

const {
  verifyDevelopmentOTP,
  sendWhatsAppSignupOTP,
  verifyWhatsAppSignupOTP,
  loginWithPIN,
  sendEmailVerification,
  verifyEmailCode,
  sendPINResetCode,
  resetPINWithCode,
} = require('../controllers/authController');

router.post('/dev/verify-otp', verifyDevelopmentOTP);

router.post('/login', loginWithPIN);

router.post('/send-email-verification', sendEmailVerification);

router.post('/verify-email', verifyEmailCode);

router.post('/forgot-pin', sendPINResetCode);

router.post('/reset-pin', resetPINWithCode);

router.post('/send-whatsapp-otp', sendWhatsAppSignupOTP);

router.post('/verify-whatsapp-otp', verifyWhatsAppSignupOTP);

module.exports = router;