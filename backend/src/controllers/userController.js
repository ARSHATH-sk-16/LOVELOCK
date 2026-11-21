
const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
  try {
    const { phone_number, full_name, email, pin,verification_token, } = req.body;
          // Require successful OTP verification
      if (!verification_token) {
        return res.status(401).json({
          status: 'error',
          message: 'Mobile number verification is required.',
        });
      }

      if (!process.env.JWT_SECRET) {
        return res.status(500).json({
          status: 'error',
          message: 'Authentication configuration is missing.',
        });
      }

      let verifiedData;

      try {
        verifiedData = jwt.verify(
          verification_token,
          process.env.JWT_SECRET
        );
      } catch (error) {
        return res.status(401).json({
          status: 'error',
          message: 'Verification token is invalid or expired. Please verify your mobile number again.',
        });
      }

      if (
        verifiedData.purpose !== 'signup' ||
        verifiedData.phone_number !== phone_number.trim()
      ) {
        return res.status(401).json({
          status: 'error',
          message: 'Mobile number verification does not match.',
        });
      }
    // Validate required fields
    if (!phone_number || !full_name || !email || !pin) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone number, full name, email and PIN are required',
      });
    }

    const cleanPhone = phone_number.trim();
    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Validate name
    if (!cleanName || cleanName.length > 100) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid name (maximum 100 characters)',
      });
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a valid email address',
      });
    }

    // Validate four-digit PIN
    if (!/^\d{4}$/.test(String(pin))) {
      return res.status(400).json({
        status: 'error',
        message: 'PIN must contain exactly 4 digits',
      });
    }

    // Check whether phone number already exists
    const existingPhone = await pool.query(
      'SELECT id FROM users WHERE phone_number = $1',
      [cleanPhone]
    );

    if (existingPhone.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this phone number already exists',
      });
    }

    // Check whether email already exists
    const existingEmail = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [cleanEmail]
    );

    if (existingEmail.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'This email address is already registered',
      });
    }

    // Securely hash the PIN
    const pinHash = await bcrypt.hash(String(pin), 12);

    // Create new user
    const result = await pool.query(
      `INSERT INTO users
       (phone_number, full_name, email, pin_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, phone_number, full_name, email, created_at`,
      [cleanPhone, cleanName, cleanEmail, pinHash]
    );

    return res.status(201).json({
      status: 'success',
      message: 'LOVELOCK account created successfully!',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('Registration error:', error.message);

    if (error.code === '23505') {
      return res.status(409).json({
        status: 'error',
        message: 'Phone number or email is already registered',
      });
    }

    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong during registration',
    });
  }
};


const getUserProfile = async (req, res) => {
  if (req.user.id !== req.params.id) {
    return res.status(403).json({
      status: 'error',
      message: 'You are not allowed to access this profile.',
    });
  }
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, phone_number, full_name, email, profile_image,
              is_active, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    return res.status(200).json({
      status: 'success',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('Profile error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve user profile',
    });
  }
};


const updateUserProfile = async (req, res) => {
  if (req.user.id !== req.params.id) {
    return res.status(403).json({
      status: 'error',
      message: 'You are not allowed to update this profile.',
    });
  }
  try {
    const { id } = req.params;
    const { full_name, profile_image } = req.body;

    if (!full_name && profile_image === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'Provide a name or profile image to update',
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET
         full_name = COALESCE($1, full_name),
         profile_image = COALESCE($2, profile_image),
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, phone_number, full_name, email,
                 profile_image, is_active, updated_at`,
      [full_name || null, profile_image === undefined ? null : profile_image, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully!',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('Profile update error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to update profile',
    });
  }
};


const findUserByPhone = async (req, res) => {
  try {
    const { phone_number } = req.params;

    if (!phone_number) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone number is required',
      });
    }

    const result = await pool.query(
      `SELECT id, full_name
       FROM users
       WHERE phone_number = $1
         AND is_active = TRUE`,
      [phone_number]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'No LOVELOCK account found with this mobile number',
      });
    }

    return res.status(200).json({
      status: 'success',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('Find user error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to find user',
    });
  }
};


module.exports = {
  registerUser,
  getUserProfile,
  updateUserProfile,
  findUserByPhone,
};
