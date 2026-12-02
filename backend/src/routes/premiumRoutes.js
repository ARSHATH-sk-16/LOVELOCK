
const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware');

const {
    getPremiumStatus,
} = require('../controllers/premiumController');

const {
    createPendingPurchase,
    getPurchaseHistory,
} = require('../controllers/purchaseController');

// Get logged-in user's premium status.
router.get(
    '/status',
    authenticateToken,
    getPremiumStatus
);

// Record a pending premium purchase.
router.post(
    '/purchase/pending',
    authenticateToken,
    createPendingPurchase
);

// Get logged-in user's purchase history.
router.get(
    '/purchase/history',
    authenticateToken,
    getPurchaseHistory
);

module.exports = router;
