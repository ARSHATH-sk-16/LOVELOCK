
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

// All partner routes require login.
router.use(authenticateToken);

// Partner management requires active Premium access.
router.post('/send',  sendPartnerRequest);
router.post('/accept',  acceptPartnerRequest);
router.get('/requests/:user_id',  getPartnerRequests);
router.post('/reject',  rejectPartnerRequest);

// Relationship lookup remains available after trial expiry.
router.get('/relationship/:user_id', getUserRelationship);

module.exports = router;
