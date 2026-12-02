
const pool = require('../config/database');

// GET PREMIUM ACCESS STATUS
const getPremiumStatus = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                trial_started_at,
                trial_ends_at,
                paid_until,
                CURRENT_TIMESTAMP AS server_time,
                COALESCE(
                    trial_ends_at > CURRENT_TIMESTAMP
                    OR paid_until > CURRENT_TIMESTAMP,
                    FALSE
                ) AS is_premium_active
             FROM premium_entitlements
             WHERE user_id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Premium entitlement not found.',
            });
        }

        const entitlement = result.rows[0];

        const isPaidActive =
            entitlement.paid_until &&
            new Date(entitlement.paid_until) >
            new Date(entitlement.server_time);

        const accessType = isPaidActive
            ? 'paid'
            : entitlement.is_premium_active
                ? 'trial'
                : 'expired';

        const accessExpiresAt = isPaidActive
            ? entitlement.paid_until
            : entitlement.trial_ends_at;

        return res.status(200).json({
            status: 'success',
            premium: {
                isActive: entitlement.is_premium_active,
                accessType,
                trialStartedAt: entitlement.trial_started_at,
                trialEndsAt: entitlement.trial_ends_at,
                paidUntil: entitlement.paid_until,
                accessExpiresAt,
                serverTime: entitlement.server_time,
            },
        });

    } catch (error) {
        console.error('Premium status error:', error);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve premium status.',
        });
    }
};

module.exports = {
    getPremiumStatus,
};
