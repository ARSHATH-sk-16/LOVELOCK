const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const sendEmail = require('../services/emailService');
const jwt = require('jsonwebtoken');
const sendWhatsAppOTP = require('../services/whatsappService');

const verifyDevelopmentOTP = async (req, res) => {
  try {
    if (
      process.env.NODE_ENV === 'production' ||
      process.env.ENABLE_TEST_OTP !== 'true'
    ) {
      return res.status(403).json({
        status: 'error',
        message: 'Development OTP verification is disabled.',
      });
    }

    const { phone_number, otp } = req.body;

    if (!phone_number || !otp) {
      return res.status(400).json({
        status: 'error',
        message: 'Mobile number and OTP are required.',
      });
    }

    const cleanPhone = phone_number.trim();
    const testOTP = process.env.TEST_OTP_CODE;

    if (!testOTP || String(otp) !== testOTP) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid verification code.',
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        status: 'error',
        message: 'Authentication configuration is missing.',
      });
    }

    const jwt = require('jsonwebtoken');

    // Issue a temporary signup verification token.
    const verificationToken = jwt.sign(
      {
        phone_number: cleanPhone,
        purpose: 'signup',
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '10m',
      }
    );

    return res.status(200).json({
      status: 'success',
      verified: true,
      message: 'Development OTP verified successfully.',
      phone_number: cleanPhone,
      verification_token: verificationToken,
      expires_in: 600,
    });

  } catch (error) {
    console.error('Development OTP error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'OTP verification failed.',
    });
  }
};

// Mobile number + 4-digit PIN login
const loginWithPIN = async (req, res) => {
  try {
    const { phone_number, pin } = req.body;

    if (!phone_number || !pin) {
      return res.status(400).json({
        status: 'error',
        message: 'Mobile number and PIN are required.',
      });
    }

    if (!/^\d{4}$/.test(String(pin))) {
      return res.status(400).json({
        status: 'error',
        message: 'PIN must contain exactly 4 digits.',
      });
    }

    const result = await pool.query(
      `SELECT id, phone_number, full_name, email, pin_hash, email_verified
       FROM users
       WHERE phone_number = $1
         AND is_active = TRUE`,
      [phone_number.trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid mobile number or PIN.',
      });
    }

    const user = result.rows[0];

    if (!user.pin_hash) {
      return res.status(401).json({
        status: 'error',
        message: 'PIN setup is required for this account.',
      });
    }

    const pinMatches = await bcrypt.compare(
      String(pin),
      user.pin_hash
    );

    if (!pinMatches) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid mobile number or PIN.',
      });
    }

    if (!user.email_verified) {
        return res.status(403).json({
            status: 'error',
            code: 'EMAIL_NOT_VERIFIED',
            message: 'Please verify your email before signing in.',
            user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            phone_number: user.phone_number,
            },
        });
    }
    
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        phone_number: user.phone_number,
        full_name: user.full_name,
        email: user.email,
      },
    });

  } catch (error) {
    console.error('PIN login error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to log in.',
    });
  }
};

const sendEmailVerification = async (req, res) => {
  let verificationCodeId;

  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        status: 'error',
        message: 'User ID is required.',
      });
    }

    const userResult = await pool.query(
      `SELECT id, full_name, email, email_verified
       FROM users
       WHERE id = $1 AND is_active = TRUE`,
      [user_id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'User account not found.',
      });
    }

    const user = userResult.rows[0];

    if (user.email_verified) {
      return res.status(409).json({
        status: 'error',
        message: 'Email is already verified.',
      });
    }

    // Prevent repeated email requests.
    const recentResult = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM email_verification_codes
       WHERE user_id = $1
       AND created_at > NOW() - INTERVAL '1 minute'`,
      [user_id]
    );

    if (recentResult.rows[0].total > 0) {
      return res.status(429).json({
        status: 'error',
        message: 'Please wait one minute before requesting another code.',
      });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const codeHash = await bcrypt.hash(code, 10);

    // Expire previous unused codes before creating a new one.
    await pool.query(
      `UPDATE email_verification_codes
       SET used_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 AND used_at IS NULL`,
      [user_id]
    );

    const codeResult = await pool.query(
      `INSERT INTO email_verification_codes
       (user_id, code_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '10 minutes')
       RETURNING id`,
      [user_id, codeHash]
    );

    verificationCodeId = codeResult.rows[0].id;

    await sendEmail({
      to: user.email,
      subject: 'LOVELOCK - Verify Your Email ❤️',
      textContent:
        `Hello ${user.full_name}, your LOVELOCK verification code is ${code}. It expires in 10 minutes.`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Welcome to LOVELOCK ❤️</h2>
          <p>Hello ${user.full_name},</p>
          <p>Use this code to verify your email address:</p>
          <h1 style="letter-spacing: 8px;">${code}</h1>
          <p>This code expires in 10 minutes.</p>
          <p>If you did not request this code, please ignore this email.</p>
        </div>
      `,
    });

    return res.status(200).json({
      status: 'success',
      message: 'Verification code sent to your email.',
    });

  } catch (error) {
    if (verificationCodeId) {
      await pool.query(
        `UPDATE email_verification_codes
         SET used_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [verificationCodeId]
      ).catch(() => {});
    }

    console.error('Send email verification error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to send verification email. Please try again.',
    });
  }
};

const verifyEmailCode = async (req, res) => {
  const client = await pool.connect();

  try {
    const { user_id, code } = req.body;

    if (!user_id || !code || !/^\d{6}$/.test(String(code))) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide your user ID and valid 6-digit code.',
      });
    }

    await client.query('BEGIN');

    const codeResult = await client.query(
      `SELECT id, code_hash
       FROM email_verification_codes
       WHERE user_id = $1
       AND used_at IS NULL
       AND expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [user_id]
    );

    if (codeResult.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        status: 'error',
        message: 'Code is invalid or expired. Please request a new one.',
      });
    }

    const savedCode = codeResult.rows[0];
    const isMatch = await bcrypt.compare(
      String(code),
      savedCode.code_hash
    );

    if (!isMatch) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        status: 'error',
        message: 'Incorrect verification code.',
      });
    }

    await client.query(
      `UPDATE email_verification_codes
       SET used_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [savedCode.id]
    );

    await client.query(
      `UPDATE users
       SET email_verified = TRUE,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [user_id]
    );

    await client.query('COMMIT');

      const token = jwt.sign(
        { userId: user_id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        status: 'success',
        verified: true,
        token,
        message: 'Your email has been verified successfully!',
      });

  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Verify email error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to verify email. Please try again.',
    });
  } finally {
    client.release();
  }
};


const sendPINResetCode = async (req, res) => {
  let resetCodeId;

  try {
    const { phone_number } = req.body;

    if (!phone_number) {
      return res.status(400).json({
        status: 'error',
        message: 'Mobile number is required.',
      });
    }

    const userResult = await pool.query(
      `SELECT id, email, email_verified
       FROM users
       WHERE phone_number = $1
       AND is_active = TRUE`,
      [phone_number.trim()]
    );

    // Use a generic response to avoid revealing account details.
    const genericResponse = {
      status: 'success',
      message: 'If your account is eligible, a recovery code will be sent to your registered email.',
    };

    if (
      userResult.rows.length === 0 ||
      !userResult.rows[0].email_verified
    ) {
      return res.status(200).json(genericResponse);
    }

    const user = userResult.rows[0];

    // Limit recovery email requests.
    const recentResult = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM pin_reset_codes
       WHERE user_id = $1
       AND created_at > NOW() - INTERVAL '1 minute'`,
      [user.id]
    );

    if (recentResult.rows[0].total > 0) {
      return res.status(429).json({
        status: 'error',
        message: 'Please wait one minute before requesting another code.',
      });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const codeHash = await bcrypt.hash(code, 10);

    // Expire previous unused recovery codes.
    await pool.query(
      `UPDATE pin_reset_codes
       SET used_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
       AND used_at IS NULL`,
      [user.id]
    );

    const insertResult = await pool.query(
      `INSERT INTO pin_reset_codes
       (user_id, code_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '10 minutes')
       RETURNING id`,
      [user.id, codeHash]
    );

    resetCodeId = insertResult.rows[0].id;

    await sendEmail({
      to: user.email,
      subject: 'LOVELOCK - PIN Recovery Code ❤️',
      textContent:
        `Your LOVELOCK PIN recovery code is ${code}. It expires in 10 minutes.`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>LOVELOCK PIN Recovery ❤️</h2>
          <p>Use this code to reset your LOVELOCK PIN:</p>
          <h1 style="letter-spacing: 8px;">${code}</h1>
          <p>This code expires in 10 minutes.</p>
          <p>If you did not request this code, please ignore this email.</p>
        </div>
      `,
    });

    return res.status(200).json(genericResponse);

  } catch (error) {
    if (resetCodeId) {
      await pool.query(
        `UPDATE pin_reset_codes
         SET used_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [resetCodeId]
      ).catch(() => {});
    }

    console.error('PIN recovery email error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to send recovery email. Please try again.',
    });
  }
};


const resetPINWithCode = async (req, res) => {
  const client = await pool.connect();

  try {
    const { phone_number, code, new_pin } = req.body;

    if (!phone_number || !code || !new_pin) {
      return res.status(400).json({
        status: 'error',
        message: 'Mobile number, recovery code, and new PIN are required.',
      });
    }

    if (!/^\d{6}$/.test(String(code))) {
      return res.status(400).json({
        status: 'error',
        message: 'Recovery code must contain 6 digits.',
      });
    }

    if (!/^\d{4}$/.test(String(new_pin))) {
      return res.status(400).json({
        status: 'error',
        message: 'New PIN must contain exactly 4 digits.',
      });
    }

    await client.query('BEGIN');

    const userResult = await client.query(
      `SELECT id
       FROM users
       WHERE phone_number = $1
       AND is_active = TRUE
       AND email_verified = TRUE
       FOR UPDATE`,
      [phone_number.trim()]
    );

    if (userResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        status: 'error',
        message: 'Invalid or expired recovery request.',
      });
    }

    const userId = userResult.rows[0].id;

    const codeResult = await client.query(
      `SELECT id, code_hash, attempts
       FROM pin_reset_codes
       WHERE user_id = $1
       AND used_at IS NULL
       AND expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [userId]
    );

    if (codeResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        status: 'error',
        message: 'Invalid or expired recovery code.',
      });
    }

    const savedCode = codeResult.rows[0];

    if (savedCode.attempts >= 5) {
      await client.query(
        `UPDATE pin_reset_codes
         SET used_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [savedCode.id]
      );
      await client.query('COMMIT');

      return res.status(429).json({
        status: 'error',
        message: 'Too many incorrect attempts. Request a new recovery code.',
      });
    }

    const isMatch = await bcrypt.compare(
      String(code),
      savedCode.code_hash
    );

    if (!isMatch) {
      await client.query(
        `UPDATE pin_reset_codes
         SET attempts = attempts + 1
         WHERE id = $1`,
        [savedCode.id]
      );

      await client.query('COMMIT');

      return res.status(400).json({
        status: 'error',
        message: 'Incorrect recovery code.',
      });
    }

    const newPinHash = await bcrypt.hash(String(new_pin), 12);

    await client.query(
      `UPDATE users
       SET pin_hash = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [newPinHash, userId]
    );

    await client.query(
      `UPDATE pin_reset_codes
       SET used_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [savedCode.id]
    );

    await client.query('COMMIT');

    return res.status(200).json({
      status: 'success',
      message: 'Your LOVELOCK PIN has been reset successfully!',
    });

  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('PIN reset error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to reset PIN. Please try again.',
    });
  } finally {
    client.release();
  }
};

// Send WhatsApp OTP during signup
const sendWhatsAppSignupOTP = async (req, res) => {
  try {
    const { phone_number } = req.body;

    if (!phone_number || typeof phone_number !== 'string') {
      return res.status(400).json({
        status: 'error',
        message: 'Mobile number is required.',
      });
    }

    const cleanPhone = phone_number.trim();

    if (!/^\+?\d{10,15}$/.test(cleanPhone)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid mobile number.',
      });
    }

    // Prevent OTP signup for an already registered number.
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE phone_number = $1 LIMIT 1',
      [cleanPhone]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'This mobile number is already registered.',
      });
    }

    // Limit OTP requests to one per minute.
    const recentOTP = await pool.query(
      `SELECT id FROM phone_verification_codes
       WHERE phone_number = $1
       AND created_at > NOW() - INTERVAL '60 seconds'
       LIMIT 1`,
      [cleanPhone]
    );

    if (recentOTP.rows.length > 0) {
      return res.status(429).json({
        status: 'error',
        message: 'Please wait one minute before requesting another code.',
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const codeHash = await bcrypt.hash(otp, 10);

    // Invalidate older unused codes.
    await pool.query(
      `UPDATE phone_verification_codes
       SET used_at = NOW()
       WHERE phone_number = $1 AND used_at IS NULL`,
      [cleanPhone]
    );

    const savedOTP = await pool.query(
      `INSERT INTO phone_verification_codes
       (phone_number, code_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '10 minutes')
       RETURNING id`,
      [cleanPhone, codeHash]
    );

    try {
      await sendWhatsAppOTP(cleanPhone, otp);
    } catch (sendError) {
      await pool.query(
        `UPDATE phone_verification_codes
         SET used_at = NOW()
         WHERE id = $1`,
        [savedOTP.rows[0].id]
      );

      throw sendError;
    }

    return res.status(200).json({
      status: 'success',
      message: 'Verification code sent to your WhatsApp number.',
    });

  } catch (error) {
    console.error('WhatsApp OTP sending error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to send verification code. Please try again.',
    });
  }
};


// Verify WhatsApp OTP during signup
const verifyWhatsAppSignupOTP = async (req, res) => {
  const client = await pool.connect();

  try {
    const { phone_number, otp } = req.body;

    if (!phone_number || !otp) {
      return res.status(400).json({
        status: 'error',
        message: 'Mobile number and verification code are required.',
      });
    }

    const cleanPhone = String(phone_number).trim();

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid six-digit code.',
      });
    }

    await client.query('BEGIN');

    const result = await client.query(
      `SELECT id, code_hash, attempts
       FROM phone_verification_codes
       WHERE phone_number = $1
       AND used_at IS NULL
       AND expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [cleanPhone]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(401).json({
        status: 'error',
        message: 'Verification code is invalid or expired.',
      });
    }

    const savedOTP = result.rows[0];

    if (savedOTP.attempts >= 5) {
      await client.query(
        `UPDATE phone_verification_codes
         SET used_at = NOW()
         WHERE id = $1`,
        [savedOTP.id]
      );

      await client.query('COMMIT');

      return res.status(429).json({
        status: 'error',
        message: 'Too many incorrect attempts. Please request a new code.',
      });
    }

    const isValid = await bcrypt.compare(
      String(otp),
      savedOTP.code_hash
    );

    if (!isValid) {
      const newAttempts = Number(savedOTP.attempts) + 1;

      await client.query(
        `UPDATE phone_verification_codes
         SET attempts = $1,
             used_at = CASE WHEN $1 >= 5 THEN NOW() ELSE used_at END
         WHERE id = $2`,
        [newAttempts, savedOTP.id]
      );

      await client.query('COMMIT');

      return res.status(401).json({
        status: 'error',
        message: 'Incorrect verification code.',
      });
    }

    await client.query(
      `UPDATE phone_verification_codes
       SET used_at = NOW()
       WHERE id = $1`,
      [savedOTP.id]
    );

    await client.query('COMMIT');

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        status: 'error',
        message: 'Authentication configuration is missing.',
      });
    }

    const verificationToken = jwt.sign(
      {
        phone_number: cleanPhone,
        purpose: 'signup',
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '10m',
      }
    );

    return res.status(200).json({
      status: 'success',
      verified: true,
      message: 'WhatsApp number verified successfully.',
      phone_number: cleanPhone,
      verification_token: verificationToken,
      expires_in: 600,
    });

  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('WhatsApp OTP verification error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'OTP verification failed. Please try again.',
    });

  } finally {
    client.release();
  }
};


module.exports = {
  verifyDevelopmentOTP,
  sendWhatsAppSignupOTP,
  verifyWhatsAppSignupOTP,
  loginWithPIN,
  sendEmailVerification,
  verifyEmailCode,
  sendPINResetCode,
  resetPINWithCode,
};
