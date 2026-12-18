/**
 * Run: npm run seed (from backend folder, with .env configured)
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Team = require('../src/models/Team');

const IPL_TEAMS = [
  { shortName: 'CSK', name: 'Chennai Super Kings', captain: 'MS Dhoni', coach: 'Stephen Fleming', homeCity: 'Chennai', points: 0, wins: 0, losses: 0 },
  { shortName: 'MI', name: 'Mumbai Indians', captain: 'Hardik Pandya', coach: 'Mark Boucher', homeCity: 'Mumbai', points: 0, wins: 0, losses: 0 },
  { shortName: 'RCB', name: 'Royal Challengers Bengaluru', captain: 'Virat Kohli', coach: 'Andy Flower', homeCity: 'Bengaluru', points: 0, wins: 0, losses: 0 },
  { shortName: 'KKR', name: 'Kolkata Knight Riders', captain: 'Shreyas Iyer', coach: 'Chandrakant Pandit', homeCity: 'Kolkata', points: 0, wins: 0, losses: 0 },
  { shortName: 'SRH', name: 'Sunrisers Hyderabad', captain: 'Pat Cummins', coach: 'Daniel Vettori', homeCity: 'Hyderabad', points: 0, wins: 0, losses: 0 },
  { shortName: 'RR', name: 'Rajasthan Royals', captain: 'Sanju Samson', coach: 'Kumar Sangakkara', homeCity: 'Jaipur', points: 0, wins: 0, losses: 0 },
  { shortName: 'DC', name: 'Delhi Capitals', captain: 'Rishabh Pant', coach: 'Ricky Ponting', homeCity: 'Delhi', points: 0, wins: 0, losses: 0 },
  { shortName: 'PBKS', name: 'Punjab Kings', captain: 'Shreyas Iyer', coach: 'Trevor Bayliss', homeCity: 'Mohali', points: 0, wins: 0, losses: 0 },
  { shortName: 'GT', name: 'Gujarat Titans', captain: 'Shubman Gill', coach: 'Ashish Nehra', homeCity: 'Ahmedabad', points: 0, wins: 0, losses: 0 },
  { shortName: 'LSG', name: 'Lucknow Super Giants', captain: 'KL Rahul', coach: 'Justin Langer', homeCity: 'Lucknow', points: 0, wins: 0, losses: 0 },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('Set MONGODB_URI in backend/.env');

  await mongoose.connect(uri);

  for (const data of IPL_TEAMS) {
    await Team.findOneAndUpdate({ shortName: data.shortName }, data, {
      upsert: true,
      new: true,
    });
  }

  const count = await Team.countDocuments();
  console.log(`Seeded IPL teams. Total in DB: ${count}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});