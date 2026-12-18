const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    shortName: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true },
    captain: { type: String, default: '' },
    coach: { type: String, default: '' },
    homeCity: { type: String, default: '' },
    points: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Fields users can subscribe to individually
teamSchema.statics.WATCHABLE_FIELDS = [
  'captain',
  'coach',
  'homeCity',
  'points',
  'wins',
  'losses',
];

module.exports = mongoose.model('Team', teamSchema);