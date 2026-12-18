const Team = require('../models/Team');
const { notifySubscribers } = require('./notifyUsers');

function getChangedFields(updateDescription) {
  if (!updateDescription) return [];
  const updated = Object.keys(updateDescription.updatedFields || {});
  const removed = Object.keys(updateDescription.removedFields || {});
  return [...new Set([...updated, ...removed])];
}

function startTeamChangeStream(onNotifications) {
  const collection = Team.collection;

  const stream = collection.watch([], { fullDocument: 'updateLookup' });

  stream.on('change', async (change) => {
    try {
      const teamId = change.documentKey?._id;
      if (!teamId) return;

      let operation = change.operationType;
      let changedFields = [];
      let documentAfter = change.fullDocument || null;

      if (operation === 'update' || operation === 'replace') {
        changedFields = getChangedFields(change.updateDescription);
        if (changedFields.length === 0 && operation === 'update') return;
      }

      if (operation === 'insert') {
        changedFields = Team.WATCHABLE_FIELDS;
      }

      const delivered = await notifySubscribers(teamId, {
        operation,
        changedFields,
        documentAfter,
      });

      if (onNotifications && delivered.length > 0) {
        onNotifications(delivered);
      }
    } catch (err) {
      console.error('Change stream handler error:', err.message);
    }
  });

  stream.on('error', (err) => {
    console.error('Change stream error:', err.message);
  });

  console.log('Watching Team collection for changes');
  return stream;
}

module.exports = { startTeamChangeStream };