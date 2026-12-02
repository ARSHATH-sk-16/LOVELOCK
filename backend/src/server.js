
require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const pool = require('./config/database');
const userRoutes = require('./routes/userRoutes');
const partnerRoutes = require('./routes/partnerRoutes');
const messageRoutes = require('./routes/messageRoutes');
const authRoutes = require('./routes/authRoutes');
const breakupRoutes = require('./routes/breakupRoutes');
const premiumRoutes = require('./routes/premiumRoutes');

const authenticateToken = require('./middleware/authMiddleware');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});


// Authenticate every Socket.IO connection using JWT and premium access.
io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error('Authentication token required'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const premiumResult = await pool.query(
      `SELECT
          COALESCE(
              trial_ends_at > CURRENT_TIMESTAMP
              OR paid_until > CURRENT_TIMESTAMP,
              FALSE
          ) AS is_active
      FROM premium_entitlements
      WHERE user_id = $1`,
      [userId]
    );

    if (
      premiumResult.rows.length === 0 ||
      !premiumResult.rows[0].is_active
    ) {
      return next(new Error('PREMIUM_REQUIRED'));
    }

    socket.data.userId = userId;
    next();

  } catch (error) {
    console.error('Socket authentication error:', error.message);
    next(new Error('Authentication or premium verification failed'));
  }
});


io.on('connection',async (socket) => {
  const userId = socket.data.userId;

    // Recheck premium access before every incoming Socket.IO event.
    socket.use(async (packet, next) => {
      try {
        const premiumResult = await pool.query(
          `SELECT
              COALESCE(
                  trial_ends_at > CURRENT_TIMESTAMP
                  OR paid_until > CURRENT_TIMESTAMP,
                  FALSE
              ) AS is_active
          FROM premium_entitlements
          WHERE user_id = $1`,
          [userId]
        );

        if (
          premiumResult.rows.length === 0 ||
          !premiumResult.rows[0].is_active
        ) {
          socket.emit('premium_required', {
            code: 'PREMIUM_REQUIRED',
            message: 'Your premium access has expired.',
          });

          socket.disconnect(true);

          return next(new Error('PREMIUM_REQUIRED'));
        }

        next();

      } catch (error) {
        console.error('Socket premium check error:', error.message);
        next(new Error('Unable to verify premium access'));
      }
    });

  console.log('Authenticated LOVELOCK user connected:', userId);
  
  // Give each authenticated user a private Socket.IO room.
  socket.join(`user_${userId}`);

    // Notify the partner that this user is online.
    // Find all active relationships belonging to this user.
    const onlineResult = await pool.query(
      `SELECT
        id,
        CASE
          WHEN partner_one_id = $1 THEN partner_two_id
          ELSE partner_one_id
        END AS partner_id
      FROM relationships
      WHERE status = 'active'
        AND (partner_one_id = $1 OR partner_two_id = $1)`,
      [userId]
    );

    for (const relationship of onlineResult.rows) {
      const roomName = `relationship_${relationship.id}`;

      // Join this user's active relationship room.
      socket.join(roomName);

      // Check whether the partner already has an active connection.
      const partnerSockets = await io.in(
        `user_${relationship.partner_id}`
      ).fetchSockets();

      const partnerIsOnline = partnerSockets.length > 0;

      // Tell this user the partner's current status.
      socket.emit('partner_status', {
        userId: relationship.partner_id,
        status: partnerIsOnline ? 'online' : 'offline',
      });

      // Notify the partner that this user has connected.
      socket.to(roomName).emit('partner_status', {
        userId,
        status: 'online',
      });
    }

  // Join only a relationship that belongs to the authenticated user.
  socket.on('join_relationship', async ({ relationshipId } = {}, callback) => {
    try {
      if (!relationshipId) {
        return callback?.({
          status: 'error',
          message: 'Relationship ID is required',
        });
      }

      const result = await pool.query(
        `SELECT id
         FROM relationships
         WHERE id = $1
           AND status = 'active'
           AND (partner_one_id = $2 OR partner_two_id = $2)`,
        [relationshipId, userId]
      );

      if (result.rows.length === 0) {
        return callback?.({
          status: 'error',
          message: 'You are not part of this active relationship',
        });
      }

      socket.join(`relationship_${relationshipId}`);

      callback?.({
        status: 'success',
        message: 'Joined relationship chat successfully',
      });
    } catch (error) {
      console.error('Join relationship error:', error.message);

      callback?.({
        status: 'error',
        message: 'Unable to join relationship chat',
      });
    }
  });

  // Save and broadcast messages using the authenticated user's ID.
  socket.on('send_message', async (message, callback) => {
    try {
      const {
        relationship_id,
        message_type,
        message_text,
        media_url,
      } = message || {};

      if (!relationship_id || !message_type) {
        return callback?.({
          status: 'error',
          message: 'Relationship ID and message type are required',
        });
      }

      if (!['text', 'image', 'video'].includes(message_type)) {
        return callback?.({
          status: 'error',
          message: 'Invalid message type',
        });
      }

      if (message_type === 'text' && !message_text?.trim()) {
        return callback?.({
          status: 'error',
          message: 'Message text cannot be empty',
        });
      }

      if (
        (message_type === 'image' || message_type === 'video') &&
        !media_url
      ) {
        return callback?.({
          status: 'error',
          message: 'Media URL is required',
        });
      }

      const roomName = `relationship_${relationship_id}`;

      // Require the authenticated user to have joined this chat room.
      if (!socket.rooms.has(roomName)) {
        return callback?.({
          status: 'error',
          message: 'Join the relationship chat before sending messages',
        });
      }

      // Verify active relationship membership again before saving.
      const relationship = await pool.query(
        `SELECT id
         FROM relationships
         WHERE id = $1
           AND status = 'active'
           AND (partner_one_id = $2 OR partner_two_id = $2)`,
        [relationship_id, userId]
      );

      if (relationship.rows.length === 0) {
        return callback?.({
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
          userId,
          message_type,
          message_type === 'text' ? message_text.trim() : null,
          media_url || null,
        ]
      );

      const savedMessage = result.rows[0];

      io.to(roomName).emit('receive_message', savedMessage);

      callback?.({
        status: 'success',
        message: 'Message sent successfully',
        data: savedMessage,
      });
    } catch (error) {
      console.error('Real-time message error:', error.message);

      callback?.({
        status: 'error',
        message: 'Unable to send message',
      });
    }
  });

  socket.on('messages_read', async (data, callback) => {
    try {
      const { relationship_id } = data || {};

      if (!relationship_id) {
        return callback?.({
          status: 'error',
          message: 'Relationship ID is required',
        });
      }
 
      const relationship = await pool.query(
        `SELECT id
        FROM relationships
        WHERE id = $1
          AND status = 'active'
          AND (partner_one_id = $2 OR partner_two_id = $2)`,
        [relationship_id, userId]
      );

      if (relationship.rows.length === 0) {
        return callback?.({
          status: 'error',
          message: 'You are not part of this active relationship',
        });
      }

      const result = await pool.query(
        `UPDATE messages
        SET is_read = TRUE,
            read_at = CURRENT_TIMESTAMP
        WHERE relationship_id = $1
          AND sender_id != $2
          AND is_read = FALSE
        RETURNING id, is_read, read_at`,
        [relationship_id, userId]
      );

      io.to(`relationship_${relationship_id}`).emit('messages_read', {
        reader_id: userId,
        messages: result.rows,
      });

      callback?.({
        status: 'success',
        message: 'Read receipts updated',
      });
    } catch (error) {
      console.error('Messages read error:', error.message);

      callback?.({
        status: 'error',
        message: 'Unable to update read receipts',
      });
    }
  });

  // Typing indicator
  socket.on('typing', (data) => {
    try {
      const { relationship_id } = data || {};

      if (!relationship_id) return;

      const roomName = `relationship_${relationship_id}`;

      if (!socket.rooms.has(roomName)) return;

      socket.to(roomName).emit('partner_typing', {
        userId,
      });
    } catch (error) {
      console.error('Typing event error:', error.message);
    }
  });

  socket.on('disconnect', async () => {
    console.log('LOVELOCK user disconnected:', userId);

    try {
      // Check whether this account still has another active connection.
      const remainingSockets = await io
        .in(`user_${userId}`)
        .fetchSockets();

      // Do not mark the user offline if another device is connected.
      if (remainingSockets.length > 0) {
        return;
      }

      const offlineResult = await pool.query(
        `SELECT id
        FROM relationships
        WHERE status = 'active'
          AND (partner_one_id = $1 OR partner_two_id = $1)`,
        [userId]
      );

      offlineResult.rows.forEach((relationship) => {
        socket.to(`relationship_${relationship.id}`).emit(
          'partner_status',
          {
            userId,
            status: 'offline',
          }
        );
      });
    } catch (error) {
      console.error('Partner offline status error:', error.message);
    }
  });

});

// REST API setup
app.use(cors());
app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/breakups', breakupRoutes);
app.use('/api/premium', premiumRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'LOVELOCK Backend is running! ❤️',
    status: 'success',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    message: 'LOVELOCK API is healthy',
    status: 'OK',
  });
});

app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');

    res.json({
      status: 'success',
      message: 'Database connected successfully',
      time: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
    });
  }
});

app.get('/api/auth-test', authenticateToken, (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Authentication successful! ❤️',
    userId: req.user.id,
  });
});


// Automatically complete expired breakup countdowns.
const expireBreakups = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Lock relationships first to match the controller's lock order.
    const expired = await client.query(
      `SELECT r.id AS relationship_id,
              b.id AS breakup_id
       FROM relationships r
       JOIN breakup_requests b
         ON b.relationship_id = r.id
       WHERE r.status = 'active'
         AND b.status = 'pending'
         AND b.scheduled_end_at <= CURRENT_TIMESTAMP
       FOR UPDATE OF r SKIP LOCKED`
    );

    for (const item of expired.rows) {
      await client.query(
        `UPDATE breakup_requests
         SET status = 'completed',
             completed_at = CURRENT_TIMESTAMP
         WHERE id = $1
           AND status = 'pending'`,
        [item.breakup_id]
      );

      await client.query(
        `UPDATE relationships
         SET status = 'ended',
             ended_at = CURRENT_TIMESTAMP
         WHERE id = $1
           AND status = 'active'`,
        [item.relationship_id]
      );
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Automatic breakup expiry error:', error.message);
  } finally {
    client.release();
  }
};

// Check immediately and then every 30 seconds.
expireBreakups();

setInterval(expireBreakups, 30 * 1000);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`LOVELOCK server running on port ${PORT}`);
});
