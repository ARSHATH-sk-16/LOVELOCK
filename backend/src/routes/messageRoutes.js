
const express = require('express');
const router = express.Router();

const {
  sendMessage,
  getMessages,
  markMessagesAsRead,
} = require('../controllers/messageController');

const authenticateToken = require('../middleware/authMiddleware');
const requirePremium = require('../middleware/requirePremium');

// All chat endpoints require login and active premium access.
router.use(authenticateToken);
router.use(requirePremium);

// Send a message
router.post('/send', sendMessage);

// Get messages for a relationship
router.get('/:relationship_id', getMessages);

// Mark messages as read
router.post('/read', markMessagesAsRead);

module.exports = router;
