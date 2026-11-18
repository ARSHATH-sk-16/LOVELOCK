
const express = require('express');
const router = express.Router();

const {
  sendMessage,
  getMessages,
  markMessagesAsRead,
} = require('../controllers/messageController');

// Send a message
router.post('/send', sendMessage);

// Get messages for a relationship
router.get('/:relationship_id', getMessages);

// Mark messages as read
router.post('/read', markMessagesAsRead);

module.exports = router;
