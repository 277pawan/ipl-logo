const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    // Empty array = notify on any field change; otherwise only these fields
    fields: { type: [String], default: [] },
  },
  { timestamps: true }
);

subscriptionSchema.index({ user: 1, team: 1 }, { unique: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);