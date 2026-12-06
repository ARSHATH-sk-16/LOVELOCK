
const express = require('express');
const router = express.Router();

const {
  sendMessage,
  getMessages,
  markMessagesAsRead,
} = require('../controllers/messageController');

const authenticateToken = require('../middleware/authMiddleware');

// All chat endpoints require login.
router.use(authenticateToken);

// Send a message
router.post('/send', sendMessage);

// Get messages for a relationship
router.get('/:relationship_id', getMessages);

// Mark messages as read
router.post('/read', markMessagesAsRead);

module.exports = router;
