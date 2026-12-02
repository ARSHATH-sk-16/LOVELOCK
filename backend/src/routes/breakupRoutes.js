
const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware');
const requirePremium = require('../middleware/requirePremium');

const {
  getBreakupStatus,
  initiateBreakup,
  confirmBreakup,
  reconcileBreakup,
  cancelBreakup,
} = require('../controllers/breakupController');

// All breakup routes require login and active premium access.
router.use(authenticateToken);
router.use(requirePremium);

// Get breakup status.
router.get('/:relationship_id', getBreakupStatus);

// Start the 14-day countdown.
router.post('/initiate', initiateBreakup);

// Confirm the breakup.
router.post('/confirm', confirmBreakup);

// Request reconciliation.
router.post('/reconcile', reconcileBreakup);

// Agree to mutual cancellation.
router.post('/cancel', cancelBreakup);

module.exports = router;
