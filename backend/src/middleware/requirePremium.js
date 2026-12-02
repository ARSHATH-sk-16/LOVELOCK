
const pool = require('../config/database');

const requirePremium = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                COALESCE(
                    trial_ends_at > CURRENT_TIMESTAMP
                    OR paid_until > CURRENT_TIMESTAMP,
                    FALSE
                ) AS is_active
             FROM premium_entitlements
             WHERE user_id = $1`,
            [userId]
        );

        if (
            result.rows.length === 0 ||
            !result.rows[0].is_active
        ) {
            return res.status(403).json({
                status: 'error',
                code: 'PREMIUM_REQUIRED',
                message: 'Your premium access has expired. Please purchase premium access to continue.',
            });
        }

        next();

    } catch (error) {
        console.error('Premium middleware error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to verify premium access.',
        });
    }
};

module.exports = requirePremium;
