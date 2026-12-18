const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    operation: { type: String, enum: ['insert', 'update', 'replace', 'delete'], required: true },
    changedFields: { type: [String], default: [] },
    message: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);