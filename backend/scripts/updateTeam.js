/**
 * Admin-style update from CLI (bypasses HTTP; still triggers change stream).
 * Example:
 *   node scripts/updateTeam.js CSK points=14 wins=7
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Team = require('../src/models/Team');

async function main() {
  const [shortName, ...pairs] = process.argv.slice(2);
  if (!shortName || pairs.length === 0) {
    console.log('Usage: node scripts/updateTeam.js <SHORT_NAME> field=value ...');
    process.exit(1);
  }

  const updates = {};
  for (const pair of pairs) {
    const [key, raw] = pair.split('=');
    if (!key || raw === undefined) continue;
    updates[key] = Number.isNaN(Number(raw)) ? raw : Number(raw);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const team = await Team.findOneAndUpdate({ shortName: shortName.toUpperCase() }, updates, {
    new: true,
  });
  if (!team) {
    console.error('Team not found:', shortName);
    process.exit(1);
  }
  console.log('Updated:', team.toObject());
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});