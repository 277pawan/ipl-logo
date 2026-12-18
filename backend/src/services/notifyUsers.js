const Subscription = require('../models/Subscription');
const Notification = require('../models/Notification');
const Team = require('../models/Team');

function fieldMatchesSubscription(changedFields, subFields) {
  if (!subFields || subFields.length === 0) return true;
  return changedFields.some((f) => subFields.includes(f));
}

function buildMessage(teamName, operation, changedFields) {
  if (operation === 'delete') {
    return `${teamName} was removed from the league data`;
  }
  if (changedFields.length === 0) {
    return `${teamName} was updated`;
  }
  return `${teamName}: ${changedFields.join(', ')} changed`;
}

async function notifySubscribers(teamId, { operation, changedFields, documentAfter }) {
  const team = await Team.findById(teamId).lean();
  const teamName = team?.name || documentAfter?.name || 'Team';

  const subs = await Subscription.find({ team: teamId }).populate('user');
  const relevant = subs.filter((sub) =>
    fieldMatchesSubscription(changedFields, sub.fields)
  );

  if (relevant.length === 0) return [];

  const created = [];
  for (const sub of relevant) {
    const message = buildMessage(teamName, operation, changedFields);
    const note = await Notification.create({
      user: sub.user._id,
      team: teamId,
      operation,
      changedFields,
      message,
      payload: documentAfter || team,
    });
    created.push({ userId: sub.user._id.toString(), notification: note });
  }
  return created;
}

module.exports = { notifySubscribers, fieldMatchesSubscription };