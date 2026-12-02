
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

// All partner routes require login and active premium access.
router.use(authenticateToken);
router.use(requirePremium);

// Send a partner connection request
router.post('/send', sendPartnerRequest);

// Accept a partner connection request
router.post('/accept', acceptPartnerRequest);

// Get incoming pending partner requests
router.get('/requests/:user_id', getPartnerRequests);

// Reject a partner connection request
router.post('/reject', rejectPartnerRequest);

// Get active relationship for a user
router.get('/relationship/:user_id', getUserRelationship);

module.exports = router;
