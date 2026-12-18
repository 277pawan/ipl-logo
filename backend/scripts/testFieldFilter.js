/**
 * Offline check — no DB. Run: node scripts/testFieldFilter.js
 */
const { fieldMatchesSubscription } = require('../src/services/notifyUsers');

function assert(label, condition) {
  if (!condition) {
    console.error('FAIL:', label);
    process.exit(1);
  }
  console.log('OK:', label);
}

assert('empty sub fields = match any', fieldMatchesSubscription(['points'], []));
assert('overlap matches', fieldMatchesSubscription(['points', 'wins'], ['points']));
assert('no overlap', !fieldMatchesSubscription(['captain'], ['points']));
assert('partial overlap', fieldMatchesSubscription(['coach', 'captain'], ['captain', 'points']));

console.log('All field filter checks passed.');