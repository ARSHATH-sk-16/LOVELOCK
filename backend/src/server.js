
require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const pool = require('./config/database');
const userRoutes = require('./routes/userRoutes');
const partnerRoutes = require('./routes/partnerRoutes');
const messageRoutes = require('./routes/messageRoutes');

const authRoutes = require('./routes/authRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log('LOVELOCK user connected:', socket.id);

  // Join a couple's private chat room
  
  socket.on('join_relationship', async ({ relationshipId, userId }, callback) => {
    try {
      if (!relationshipId || !userId) {
        return callback?.({
          status: 'error',
          message: 'Relationship ID and user ID are required',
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

      console.log('User joined relationship:', relationshipId);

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


  // Receive and broadcast a new chat message
  
socket.on('send_message', async (message, callback) => {
  try {
    const {
      relationship_id,
      sender_id,
      message_type,
      message_text,
      media_url,
    } = message || {};

    if (!relationship_id || !sender_id || !message_type) {
      return callback?.({
        status: 'error',
        message: 'Relationship ID, sender ID and message type are required',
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

    // Verify that the sender belongs to this active relationship
    const relationship = await pool.query(
      `SELECT id
       FROM relationships
       WHERE id = $1
         AND status = 'active'
         AND (partner_one_id = $2 OR partner_two_id = $2)`,
      [relationship_id, sender_id]
    );

    if (relationship.rows.length === 0) {
      return callback?.({
        status: 'error',
        message: 'You are not part of this active relationship',
      });
    }

    // Save the message before broadcasting it
    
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

    const savedMessage = result.rows[0];

    // Deliver the saved message to the relationship room
    io.to(`relationship_${relationship_id}`).emit(
      'receive_message',
      savedMessage
    );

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


  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('LOVELOCK user disconnected:', socket.id);
  });
});

app.use(cors());
app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/auth', authRoutes);

// Backend welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'LOVELOCK Backend is running! ❤️',
    status: 'success',
  });
});

// API health check
app.get('/api/health', (req, res) => {
  res.json({
    message: 'LOVELOCK API is healthy',
    status: 'OK',
  });
});

// Database connection test
app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');

    res.json({
      message: 'LOVELOCK database connected successfully! ❤️',
      databaseTime: result.rows[0].now,
      status: 'success',
    });
  } catch (error) {
    console.error('Database test failed:', error.message);

    res.status(500).json({
      message: 'Database connection failed',
      error: error.message,
      status: 'error',
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`LOVELOCK server running on port ${PORT}`);
});
