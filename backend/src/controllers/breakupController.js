
const pool = require('../config/database');

// Helper: identify which partner is making the request.
async function getRelationship(client, relationshipId, userId) {
  const result = await client.query(
    `SELECT *
     FROM relationships
     WHERE id = $1
       AND (partner_one_id = $2 OR partner_two_id = $2)
     FOR UPDATE`,
    [relationshipId, userId]
  );

  return result.rows[0] || null;
}

// Helper: complete a breakup when its deadline expires.
async function completeIfExpired(client, breakup) {
  if (
    breakup &&
    breakup.status === 'pending' &&
    new Date(breakup.scheduled_end_at).getTime() <= Date.now()
  ) {
    await client.query(
      `UPDATE breakup_requests
       SET status = 'completed',
           completed_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [breakup.id]
    );

    await client.query(
      `UPDATE relationships
       SET status = 'ended',
           ended_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [breakup.relationship_id]
    );

    return true;
  }

  return false;
}

// GET: Get breakup status for a relationship.

const getBreakupStatus = async (req, res) => {
  const { relationship_id } = req.params;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const relationship = await getRelationship(
      client,
      relationship_id,
      req.user.id
    );

    if (!relationship) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        status: 'error',
        message: 'Relationship not found',
      });
    }

    const result = await client.query(
      `SELECT *
       FROM breakup_requests
       WHERE relationship_id = $1
       ORDER BY created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [relationship_id]
    );

    let breakup = result.rows[0] || null;

    if (breakup && breakup.status === 'pending') {
      const expired = await completeIfExpired(client, breakup);

      if (expired) {
        breakup.status = 'completed';
        breakup.completed_at = new Date();
        relationship.status = 'ended';
      }
    }

    await client.query('COMMIT');

    return res.json({
      status: 'success',
      relationship_status: relationship.status,
      current_user_is_partner_one:
        relationship.partner_one_id === req.user.id,
      breakup,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Get breakup status error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to get breakup status',
    });
  } finally {
    client.release();
  }
};

// POST: Start the 14-day breakup countdown.
const initiateBreakup = async (req, res) => {
  const { relationship_id } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const relationship = await getRelationship(
      client,
      relationship_id,
      req.user.id
    );

    if (!relationship || relationship.status !== 'active') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        status: 'error',
        message: 'No active relationship found',
      });
    }

    const existing = await client.query(
      `SELECT id
       FROM breakup_requests
       WHERE relationship_id = $1
         AND status = 'pending'
       FOR UPDATE`,
      [relationship_id]
    );

    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        status: 'error',
        message: 'A breakup process is already active',
      });
    }

    const isPartnerOne =
      relationship.partner_one_id === req.user.id;

    const result = await client.query(
      `INSERT INTO breakup_requests (
         relationship_id,
         initiated_by,
         partner_one_confirmed,
         partner_two_confirmed,
         status,
         initiated_at,
         scheduled_end_at
       )
       VALUES (
         $1, $2, $3, $4, 'pending',
         CURRENT_TIMESTAMP,
         CURRENT_TIMESTAMP + INTERVAL '14 days'
       )
       RETURNING *`,
      [
        relationship_id,
        req.user.id,
        isPartnerOne,
        !isPartnerOne,
      ]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      status: 'success',
      message: '14-day breakup countdown started',
      breakup: result.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Initiate breakup error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to start breakup process',
    });
  } finally {
    client.release();
  }
};

// POST: Second partner confirms breakup.
// The remaining countdown is divided by two.
const confirmBreakup = async (req, res) => {
  const { relationship_id } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const relationship = await getRelationship(
      client,
      relationship_id,
      req.user.id
    );

    if (!relationship || relationship.status !== 'active') {
      await client.query('ROLLBACK');
      return res.status(404).json({
        status: 'error',
        message: 'Active relationship not found',
      });
    }

    const result = await client.query(
      `SELECT *
       FROM breakup_requests
       WHERE relationship_id = $1
         AND status = 'pending'
       FOR UPDATE`,
      [relationship_id]
    );

    const breakup = result.rows[0];

    if (!breakup) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        status: 'error',
        message: 'No pending breakup process found',
      });
    }

    if (await completeIfExpired(client, breakup)) {
      await client.query('COMMIT');
      return res.status(400).json({
        status: 'error',
        message: 'The breakup countdown has expired',
      });
    }

    const isPartnerOne =
      relationship.partner_one_id === req.user.id;

    const alreadyConfirmed = isPartnerOne
      ? breakup.partner_one_confirmed
      : breakup.partner_two_confirmed;

    if (alreadyConfirmed) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        status: 'error',
        message: 'You have already confirmed',
      });
    }

    const otherPartnerAlreadyConfirmed = isPartnerOne
    ? breakup.partner_two_confirmed
    : breakup.partner_one_confirmed;

  const newDeadline = otherPartnerAlreadyConfirmed
    ? new Date(
        Date.now() +
        Math.max(
          0,
          new Date(breakup.scheduled_end_at).getTime() - Date.now()
        ) / 2
      )
    : breakup.scheduled_end_at;

    const updated = await client.query(
      `UPDATE breakup_requests
       SET partner_one_confirmed = CASE
             WHEN $2 THEN TRUE
             ELSE partner_one_confirmed
           END,
           partner_two_confirmed = CASE
             WHEN $2 THEN partner_two_confirmed
             ELSE TRUE
           END,
           scheduled_end_at = $3
       WHERE id = $1
       RETURNING *`,
      [breakup.id, isPartnerOne, newDeadline]
    );

    await client.query('COMMIT');

    return res.json({
      status: 'success',
      message: 'Breakup confirmation recorded',
      breakup: updated.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Confirm breakup error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to confirm breakup',
    });
  } finally {
    client.release();
  }
};

// Shared helper for reconciliation and mutual cancellation.

async function confirmPartnerDecision(req, res, decision) {
  const { relationship_id } = req.body;
  const client = await pool.connect();

  const columns = decision === 'reconcile'
    ? {
        one: 'partner_one_reconcile',
        two: 'partner_two_reconcile',
        oppositeOne: 'partner_one_cancel',
        oppositeTwo: 'partner_two_cancel',
        completedStatus: 'reconciled',
      }
    : {
        one: 'partner_one_cancel',
        two: 'partner_two_cancel',
        oppositeOne: 'partner_one_reconcile',
        oppositeTwo: 'partner_two_reconcile',
        completedStatus: 'cancelled',
      };

  try {
    await client.query('BEGIN');

    const relationship = await getRelationship(
      client,
      relationship_id,
      req.user.id
    );

    if (!relationship || relationship.status !== 'active') {
      await client.query('ROLLBACK');
      return res.status(404).json({
        status: 'error',
        message: 'Active relationship not found',
      });
    }

    const result = await client.query(
      `SELECT *
       FROM breakup_requests
       WHERE relationship_id = $1
         AND status = 'pending'
       FOR UPDATE`,
      [relationship_id]
    );

    const breakup = result.rows[0];

    if (!breakup) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        status: 'error',
        message: 'No pending breakup process found',
      });
    }

    if (await completeIfExpired(client, breakup)) {
      await client.query('COMMIT');
      return res.status(400).json({
        status: 'error',
        message: 'The breakup countdown has expired',
      });
    }

    const isPartnerOne =
      relationship.partner_one_id === req.user.id;

    const ownColumn = isPartnerOne ? columns.one : columns.two;
    const otherColumn = isPartnerOne ? columns.two : columns.one;

    const oppositeOwnColumn = isPartnerOne
      ? columns.oppositeOne
      : columns.oppositeTwo;

    const oppositeOtherColumn = isPartnerOne
      ? columns.oppositeTwo
      : columns.oppositeOne;

    // Prevent changing a decision after both partners have agreed.
    if (breakup[columns.one] && breakup[columns.two]) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        status: 'error',
        message: 'Both partners have already agreed',
      });
    }

    // If the other partner has already agreed to this decision,
    // completing it takes priority over any change.
    if (breakup[otherColumn]) {
      const update = await client.query(
        `UPDATE breakup_requests
         SET ${ownColumn} = TRUE,
             ${oppositeOwnColumn} = FALSE,
             status = $2,
             completed_at = CURRENT_TIMESTAMP
         WHERE id = $1
         RETURNING *`,
        [breakup.id, columns.completedStatus]
      );

      await client.query('COMMIT');

      return res.json({
        status: 'success',
        message: 'Both partners have agreed to this decision',
        breakup: update.rows[0],
      });
    }

    // Allow the current partner to switch their choice.
    const update = await client.query(
      `UPDATE breakup_requests
       SET ${ownColumn} = TRUE,
           ${oppositeOwnColumn} = FALSE
       WHERE id = $1
       RETURNING *`,
      [breakup.id]
    );

    await client.query('COMMIT');

    return res.json({
      status: 'success',
      message: 'Your decision has been recorded',
      breakup: update.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`${decision} confirmation error:`, error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to record your decision',
    });
  } finally {
    client.release();
  }
}

const reconcileBreakup = (req, res) =>
  confirmPartnerDecision(req, res, 'reconcile');

const cancelBreakup = (req, res) =>
  confirmPartnerDecision(req, res, 'cancel');

module.exports = {
  getBreakupStatus,
  initiateBreakup,
  confirmBreakup,
  reconcileBreakup,
  cancelBreakup,
};
