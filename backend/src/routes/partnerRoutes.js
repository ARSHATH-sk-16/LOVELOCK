
const express = require('express');
const router = express.Router();

const {
  sendPartnerRequest,
  acceptPartnerRequest,
  getPartnerRequests,
  rejectPartnerRequest,
  getUserRelationship,
} = require('../controllers/partnerController');

const authenticateToken = require('../middleware/authMiddleware');
const requirePremium = require('../middleware/requirePremium');

// All partner routes require login.
router.use(authenticateToken);

// Partner management requires active Premium access.
router.post('/send', requirePremium, sendPartnerRequest);
router.post('/accept', requirePremium, acceptPartnerRequest);
router.get('/requests/:user_id', requirePremium, getPartnerRequests);
router.post('/reject', requirePremium, rejectPartnerRequest);

// Relationship lookup remains available after trial expiry.
router.get('/relationship/:user_id', getUserRelationship);

module.exports = router;
