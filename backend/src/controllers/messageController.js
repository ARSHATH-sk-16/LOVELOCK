
const pool = require('../config/database');

// Send a message
const sendMessage = async (req, res) => {
  const {
    relationship_id,
    sender_id,
    message_type,
    message_text,
    media_url,
  } = req.body;

  if (!relationship_id || !sender_id || !message_type) {
    return res.status(400).json({
      status: 'error',
      message: 'Relationship ID, sender ID and message type are required',
    });
  }

  const allowedTypes = ['text', 'image', 'video'];

  if (!allowedTypes.includes(message_type)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid message type',
    });
  }

  if (message_type === 'text' && !message_text?.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'Message text cannot be empty',
    });
  }

  if (
    (message_type === 'image' || message_type === 'video') &&
    !media_url
  ) {
    return res.status(400).json({
      status: 'error',
      message: 'Media URL is required',
    });
  }

  try {
    const relationship = await pool.query(
      `SELECT id
       FROM relationships
       WHERE id = $1
         AND status = 'active'
         AND (partner_one_id = $2 OR partner_two_id = $2)`,
      [relationship_id, sender_id]
    );

    if (relationship.rows.length === 0) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not part of this active relationship',
      });
    }

    const result = await pool.query(
      `INSERT INTO messages
       (relationship_id, sender_id, message_type, message_text, media_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        relationship_id,
        sender_id,
        message_type,
        message_type === 'text' ? message_text.trim() : null,
        media_url || null,
      ]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Message sent successfully',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Send message error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to send message',
    });
  }
};

// Get messages for a relationship
const getMessages = async (req, res) => {
  const { relationship_id } = req.params;
  const { user_id } = req.query;
  const limit = Math.min(
    Math.max(parseInt(req.query.limit, 10) || 20, 1),
    50
  );

  const before = req.query.before;

  if (!user_id) {
    return res.status(400).json({
      status: 'error',
      message: 'User ID is required',
    });
  }

  try {
    const relationship = await pool.query(
      `SELECT id
       FROM relationships
       WHERE id = $1
         AND status = 'active'
         AND (partner_one_id = $2 OR partner_two_id = $2)`,
      [relationship_id, user_id]
    );

    if (relationship.rows.length === 0) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not part of this active relationship',
      });
    }

      const result = await pool.query(
        `SELECT
          id,
          relationship_id,
          sender_id,
          message_type,
          message_text,
          media_url,
          is_read,
          sent_at,
          read_at
        FROM messages
        WHERE relationship_id = $1
          AND ($2::timestamptz IS NULL OR sent_at < $2)
        ORDER BY sent_at DESC
        LIMIT $3`,
        [relationship_id, before || null, limit]
      );

    return res.status(200).json({
      status: 'success',
      messages: result.rows.reverse(),
      pagination: {
        limit,
        hasMore: result.rows.length === limit,
        nextBefore:
          result.rows.length > 0
            ? result.rows[0].sent_at
            : null,
      },
    });
    
  } catch (error) {
    console.error('Get messages error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve messages',
    });
  }
};


// Mark received messages as read
const markMessagesAsRead = async (req, res) => {
  const { relationship_id, user_id } = req.body;

  if (!relationship_id || !user_id) {
    return res.status(400).json({
      status: 'error',
      message: 'Relationship ID and user ID are required',
    });
  }

  try {
    // Check that the user belongs to this active relationship
    const relationship = await pool.query(
      `SELECT id
       FROM relationships
       WHERE id = $1
         AND status = 'active'
         AND (partner_one_id = $2 OR partner_two_id = $2)`,
      [relationship_id, user_id]
    );

    if (relationship.rows.length === 0) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not part of this active relationship',
      });
    }

    // Mark only messages received from the other partner as read
    const result = await pool.query(
      `UPDATE messages
       SET is_read = TRUE,
           read_at = CURRENT_TIMESTAMP
       WHERE relationship_id = $1
         AND sender_id != $2
         AND is_read = FALSE
       RETURNING id, is_read, read_at`,
      [relationship_id, user_id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Messages marked as read',
      updated_count: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    console.error('Mark messages as read error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to mark messages as read',
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  markMessagesAsRead,
};
