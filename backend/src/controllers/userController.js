
const pool = require('../config/database');

const registerUser = async (req, res) => {
  try {
    const { phone_number, full_name } = req.body;

    // Validate required fields
    if (!phone_number || !full_name) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone number and full name are required',
      });
    }

    // Check whether user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE phone_number = $1',
      [phone_number]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this phone number already exists',
      });
    }

    // Create new user
    const result = await pool.query(
      `INSERT INTO users (phone_number, full_name)
       VALUES ($1, $2)
       RETURNING id, phone_number, full_name, created_at`,
      [phone_number, full_name]
    );

    return res.status(201).json({
      status: 'success',
      message: 'LOVELOCK user created successfully!',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('Registration error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong during registration',
    });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, phone_number, full_name, profile_image,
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
       RETURNING id, phone_number, full_name,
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