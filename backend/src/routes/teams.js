const express = require('express');
const Team = require('../models/Team');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  try {
    const teams = await Team.find().sort({ shortName: 1 }).lean();
    res.json({
      teams,
      watchableFields: Team.WATCHABLE_FIELDS,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', authRequired, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).lean();
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json({ team });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;