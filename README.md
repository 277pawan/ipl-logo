# IPL Team Real-Time Notifications

Full-stack assignment app: register, subscribe to IPL teams (optional field-level), get real-time + persistent notifications when MongoDB team data changes.

- **Backend:** Node.js, Express, Mongoose, Socket.io, MongoDB Change Streams
- **Frontend:** React (Vite), Tailwind CSS, Socket.io client

See [USAGE_MANUAL.md](./USAGE_MANUAL.md) and [WRITEUP.md](./WRITEUP.md).

## Quick start

1. Copy `backend/.env.example` → `backend/.env` and set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`.
2. Copy `client/.env.example` → `client/.env` if API is not on default URLs.
3. `cd backend && npm install && npm run seed && npm run dev`
4. `cd client && npm install && npm run dev`
5. Open http://localhost:5173 — register admin with `ADMIN_EMAIL`, seed teams, subscribe, update from Admin or `node scripts/updateTeam.js CSK points=10`.