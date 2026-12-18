require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { connectDb } = require('./config/db');
const { initSocket } = require('./socket');
const { startTeamChangeStream } = require('./services/changeStream');

const authRoutes = require('./routes/auth');
const teamRoutes = require('./routes/teams');
const subscriptionRoutes = require('./routes/subscriptions');
const notificationRoutes = require('./routes/notifications');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);

const { pushNotificationsToUsers } = initSocket(server);

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const port = process.env.PORT || 5000;

async function boot() {
  await connectDb();
  startTeamChangeStream(pushNotificationsToUsers);
  server.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
}

boot().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});