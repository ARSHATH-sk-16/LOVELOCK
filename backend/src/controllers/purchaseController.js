
const pool = require('../config/database');

// RECORD A PENDING GOOGLE PLAY PURCHASE
const createPendingPurchase = async (req, res) => {
    try {
        const userId = req.user.id;
        const { purchaseToken, orderId } = req.body;

        if (!purchaseToken || typeof purchaseToken !== 'string') {
            return res.status(400).json({
                status: 'error',
                message: 'Google Play purchase token is required.',
            });
        }

        const productId = process.env.GOOGLE_PLAY_PRODUCT_ID;

        if (!productId) {
            return res.status(503).json({
                status: 'error',
                message: 'Google Play product configuration is not ready.',
            });
        }

        // Check whether this purchase token already exists.
        const existingPurchase = await pool.query(
            `SELECT user_id, purchase_status
             FROM premium_purchases
             WHERE purchase_token = $1`,
            [purchaseToken]
        );

        if (existingPurchase.rows.length > 0) {
            const existing = existingPurchase.rows[0];

            if (existing.user_id !== userId) {
                return res.status(409).json({
                    status: 'error',
                    message: 'This purchase token is already associated with another account.',
                });
            }

            return res.status(200).json({
                status: 'success',
                message: 'Purchase record already exists.',
                purchaseStatus: existing.purchase_status,
            });
        }

        // Record the purchase as pending.
        // This does NOT grant premium access.
        const result = await pool.query(
            `INSERT INTO premium_purchases (
                user_id,
                product_id,
                purchase_token,
                order_id,
                purchase_status
            )
            VALUES ($1, $2, $3, $4, 'pending')
            RETURNING id, product_id, purchase_status, created_at`,
            [
                userId,
                productId,
                purchaseToken,
                orderId || null,
            ]
        );

        return res.status(201).json({
            status: 'success',
            message: 'Purchase recorded and awaiting Google Play verification.',
            purchase: result.rows[0],
        });

    } catch (error) {
        console.error('Pending purchase error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to record purchase.',
        });
    }
};


// GET LOGGED-IN USER'S PURCHASE HISTORY
const getPurchaseHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                id,
                product_id,
                order_id,
                purchase_status,
                purchased_at,
                expires_at,
                verified_at,
                created_at
             FROM premium_purchases
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            status: 'success',
            purchases: result.rows,
        });

    } catch (error) {
        console.error('Purchase history error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve purchase history.',
        });
    }
};


module.exports = {
    createPendingPurchase,
    getPurchaseHistory,
};
