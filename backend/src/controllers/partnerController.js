
const pool = require('../config/database');

const sendPartnerRequest = async (req, res) => {
  const sender_id = req.user.id;
  const { receiver_id } = req.body;

  if (!sender_id || !receiver_id) {
    return res.status(400).json({
      status: 'error',
      message: 'Both user IDs are required',
    });
  }

  if (sender_id === receiver_id) {
    return res.status(400).json({
      status: 'error',
      message: 'You cannot connect with yourself',
    });
  }

  try {
    const sender = await pool.query(
      'SELECT id FROM users WHERE id = $1 AND is_active = TRUE',
      [sender_id]
    );

    const receiver = await pool.query(
      'SELECT id FROM users WHERE id = $1 AND is_active = TRUE',
      [receiver_id]
    );

    if (!sender.rows.length || !receiver.rows.length) {
      return res.status(404).json({
        status: 'error',
        message: 'One or both users were not found',
      });
    }

    const activeRelationship = await pool.query(
      `SELECT id FROM relationships
       WHERE status = 'active'
       AND (partner_one_id = $1 OR partner_two_id = $1
            OR partner_one_id = $2 OR partner_two_id = $2)`,
      [sender_id, receiver_id]
    );

    if (activeRelationship.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'One or both users are already in a relationship',
      });
    }

    const existingRequest = await pool.query(
      `SELECT id FROM partner_requests
       WHERE status = 'pending'
       AND (
         (sender_id = $1 AND receiver_id = $2)
         OR (sender_id = $2 AND receiver_id = $1)
       )`,
      [sender_id, receiver_id]
    );

    if (existingRequest.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'A pending request already exists',
      });
    }

    const result = await pool.query(
      `INSERT INTO partner_requests (sender_id, receiver_id)
       VALUES ($1, $2)
       RETURNING *`,
      [sender_id, receiver_id]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Partner request sent successfully!',
      request: result.rows[0],
    });

  } catch (error) {
    console.error('Partner request error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to send partner request',
    });
  }
};

// module.exports = { sendPartnerRequest };


const acceptPartnerRequest = async (req, res) => {
  const { request_id } = req.body;
  const receiver_id = req.user.id;

  if (!request_id || !receiver_id) {
    return res.status(400).json({
      status: 'error',
      message: 'Request ID and receiver ID are required',
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Lock the request so it cannot be accepted twice
    const requestResult = await client.query(
      `SELECT * FROM partner_requests
       WHERE id = $1
       FOR UPDATE`,
      [request_id]
    );

    if (requestResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        status: 'error',
        message: 'Partner request not found',
      });
    }

    const request = requestResult.rows[0];

    if (request.receiver_id !== receiver_id) {
      await client.query('ROLLBACK');
      return res.status(403).json({
        status: 'error',
        message: 'Only the receiver can accept this request',
      });
    }

    if (request.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        status: 'error',
        message: 'This request is no longer pending',
      });
    }

    // Lock both users in a consistent order
    const userIds = [
      request.sender_id,
      request.receiver_id,
    ].sort();

    await client.query(
      `SELECT id FROM users
       WHERE id = ANY($1::uuid[])
       ORDER BY id
       FOR UPDATE`,
      [userIds]
    );

    // Ensure neither user is already in an active relationship
    const relationshipCheck = await client.query(
      `SELECT id FROM relationships
       WHERE status = 'active'
       AND (
         partner_one_id = $1 OR partner_two_id = $1
         OR partner_one_id = $2 OR partner_two_id = $2
       )
       FOR UPDATE`,
      [request.sender_id, request.receiver_id]
    );

    if (relationshipCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        status: 'error',
        message: 'One or both users are already in a relationship',
      });
    }

    // Create the relationship only after acceptance
    const relationshipResult = await client.query(
      `INSERT INTO relationships
       (partner_one_id, partner_two_id)
       VALUES ($1, $2)
       RETURNING *`,
      [request.sender_id, request.receiver_id]
    );

    // Mark the request as accepted
    await client.query(
      `UPDATE partner_requests
       SET status = 'accepted',
           responded_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [request_id]
    );

    await client.query('COMMIT');

    return res.status(200).json({
      status: 'success',
      message: 'Partner request accepted! You are now connected ❤️',
      relationship: relationshipResult.rows[0],
    });

  } catch (error) {
    await client.query('ROLLBACK');

    console.error('Accept request error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to accept partner request',
    });

  } finally {
    client.release();
  }
};


const getPartnerRequests = async (req, res) => {
  const user_id = req.user.id;

  try {
    const result = await pool.query(
      `SELECT
         pr.id AS request_id,
         pr.sender_id,
         pr.receiver_id,
         pr.status,
         pr.created_at,
         u.full_name AS sender_name,
         u.phone_number AS sender_phone
       FROM partner_requests pr
       JOIN users u ON u.id = pr.sender_id
       WHERE pr.receiver_id = $1
         AND pr.status = 'pending'
       ORDER BY pr.created_at DESC`,
      [user_id]
    );

    return res.status(200).json({
      status: 'success',
      requests: result.rows,
    });

  } catch (error) {
    console.error('Get partner requests error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve partner requests',
    });
  }
};


const rejectPartnerRequest = async (req, res) => {
  const { request_id } = req.body;
  const receiver_id = req.user.id;

  if (!request_id || !receiver_id) {
    return res.status(400).json({
      status: 'error',
      message: 'Request ID and receiver ID are required',
    });
  }

  try {
    const result = await pool.query(
      `UPDATE partner_requests
       SET status = 'rejected',
           responded_at = CURRENT_TIMESTAMP
       WHERE id = $1
         AND receiver_id = $2
         AND status = 'pending'
       RETURNING *`,
      [request_id, receiver_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Pending request not found or you are not the receiver',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Partner request rejected successfully',
      request: result.rows[0],
    });

  } catch (error) {
    console.error('Reject request error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to reject partner request',
    });
  }
};


const getUserRelationship = async (req, res) => {
  const user_id = req.user.id;

  if (!user_id) {
    return res.status(400).json({
      status: 'error',
      message: 'User ID is required',
    });
  }

  try {
    const result = await pool.query(
      `SELECT
         r.id AS relationship_id,
         r.partner_one_id,
         r.partner_two_id,
         r.status,
         r.relationship_start_date,
         CASE
           WHEN r.partner_one_id = $1 THEN u2.id
           ELSE u1.id
         END AS partner_id,
         CASE
           WHEN r.partner_one_id = $1 THEN u2.full_name
           ELSE u1.full_name
         END AS partner_name,
         CASE
           WHEN r.partner_one_id = $1 THEN u2.phone_number
           ELSE u1.phone_number
         END AS partner_phone
       FROM relationships r
       JOIN users u1 ON u1.id = r.partner_one_id
       JOIN users u2 ON u2.id = r.partner_two_id
       WHERE r.status = 'active'
         AND (r.partner_one_id = $1 OR r.partner_two_id = $1)
       ORDER BY r.created_at DESC
       LIMIT 1`,
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'No active relationship found',
      });
    }

    return res.status(200).json({
      status: 'success',
      relationship: result.rows[0],
    });

  } catch (error) {
    console.error('Get relationship error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve relationship',
    });
  }
};

module.exports = {
  sendPartnerRequest,
  acceptPartnerRequest,
  getPartnerRequests,
  rejectPartnerRequest,
  getUserRelationship,
};