const express = require('express');
const Subscription = require('../models/Subscription');
const Team = require('../models/Team');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

function normalizeFields(fields) {
  if (!Array.isArray(fields)) return [];
  const allowed = new Set(Team.WATCHABLE_FIELDS);
  return [...new Set(fields.filter((f) => allowed.has(f)))];
}

router.get('/', authRequired, async (req, res) => {
  try {
    const subs = await Subscription.find({ user: req.user._id })
      .populate('team')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ subscriptions: subs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authRequired, async (req, res) => {
  try {
    const { teamId, fields } = req.body;
    if (!teamId) {
      return res.status(400).json({ error: 'teamId is required' });
    }

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ error: 'Team not found' });

    const sub = await Subscription.findOneAndUpdate(
      { user: req.user._id, team: teamId },
      { fields: normalizeFields(fields) },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).populate('team');

    res.status(201).json({ subscription: sub });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Already subscribed' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:teamId', authRequired, async (req, res) => {
  try {
    const result = await Subscription.findOneAndDelete({
      user: req.user._id,
      team: req.params.teamId,
    });
    if (!result) return res.status(404).json({ error: 'Subscription not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;