
const pool = require('../config/database');

// GRANT PREMIUM ACCESS AFTER GOOGLE PLAY VERIFICATION
const activateVerifiedPurchase = async ({
    purchaseId,
    userId,
    purchaseDate,
    verifiedExpiryDate,
}) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Lock the purchase record.
        const purchaseResult = await client.query(
            `SELECT id, user_id, purchase_status
             FROM premium_purchases
             WHERE id = $1
             FOR UPDATE`,
            [purchaseId]
        );

        if (purchaseResult.rows.length === 0) {
            throw new Error('Purchase record not found.');
        }

        const purchase = purchaseResult.rows[0];

        if (purchase.user_id !== userId) {
            throw new Error('Purchase does not belong to this user.');
        }

        // Prevent duplicate activation.
        if (purchase.purchase_status === 'verified') {
            await client.query('COMMIT');

            return {
                alreadyVerified: true,
            };
        }

        if (purchase.purchase_status !== 'pending') {
            throw new Error('Purchase is not pending verification.');
        }

        const expiryDate = new Date(verifiedExpiryDate);
        const purchasedAt = new Date(purchaseDate);

        if (
            Number.isNaN(expiryDate.getTime()) ||
            Number.isNaN(purchasedAt.getTime()) ||
            expiryDate <= purchasedAt
        ) {
            throw new Error('Invalid verified purchase dates.');
        }

        // Lock the user's premium entitlement.
        const entitlementResult = await client.query(
            `SELECT user_id, paid_until
             FROM premium_entitlements
             WHERE user_id = $1
             FOR UPDATE`,
            [userId]
        );

        if (entitlementResult.rows.length === 0) {
            throw new Error('Premium entitlement not found.');
        }

        // Google Play's verified expiry is authoritative.
        // Never calculate expiry from an unverified client request.
        await client.query(
            `UPDATE premium_entitlements
             SET paid_until = GREATEST(
                    COALESCE(paid_until, $2::timestamptz),
                    $2::timestamptz
                 ),
                 updated_at = CURRENT_TIMESTAMP
             WHERE user_id = $1`,
            [userId, expiryDate]
        );

        // Mark the purchase verified in the same transaction.
        await client.query(
            `UPDATE premium_purchases
             SET purchase_status = 'verified',
                 purchased_at = $2,
                 expires_at = $3,
                 verified_at = CURRENT_TIMESTAMP,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1`,
            [purchaseId, purchasedAt, expiryDate]
        );

        await client.query('COMMIT');

        return {
            alreadyVerified: false,
            purchaseStatus: 'verified',
            paidUntil: expiryDate,
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

module.exports = {
    activateVerifiedPurchase,
};
