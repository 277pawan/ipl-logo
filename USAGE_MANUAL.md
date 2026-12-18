# Usage Manual — IPL Team Real-Time Notifications

## 1. Purpose

This application lets users:

- Register and log in
- Subscribe to one or more IPL teams
- Optionally limit alerts to specific fields (captain, points, wins, etc.)
- Receive **real-time** updates while logged in (WebSocket)
- See **all past notifications** after logging in again (stored in MongoDB)

Administrators can change team data through the UI or CLI scripts. Every change in the `teams` collection is picked up by a **MongoDB Change Stream**, which creates notifications and pushes them to online users.

---

## 2. Development requirements

| Requirement | Version |
|-------------|---------|
| Node.js | 18 or higher |
| npm | 9+ (comes with Node) |
| MongoDB Atlas | M0+ cluster with **replica set** (Atlas default; required for change streams) |
| Modern browser | Chrome, Edge, Firefox (for WebSocket) |

Optional:

- Postman or curl for API testing
- Two browser profiles (user + admin) for demo video

---

## 3. Install

### 3.1 Clone or copy the project

Project root: `ipl-realtime-notify/` with `backend/` and `client/` folders.

### 3.2 Backend environment

```bash
cd backend
copy .env.example .env
```

Edit `backend/.env`:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | Atlas connection string, e.g. `mongodb+srv://user:pass@cluster.mongodb.net/ipl_notify?retryWrites=true&w=majority` |
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | React app URL for CORS/Socket.io (default `http://localhost:5173`) |
| `JWT_SECRET` | Long random string for signing login tokens |
| `ADMIN_EMAIL` | Email that receives `admin` role on **register** (e.g. `admin@test.com`) |

Install and seed teams:

```bash
npm install
npm run seed
```

### 3.3 Frontend environment

```bash
cd ../client
copy .env.example .env
```

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend base URL (`http://localhost:5000`) |
| `VITE_SOCKET_URL` | Same as API for Socket.io |

```bash
npm install
```

---

## 4. Run (development)

**Terminal 1 — API:**

```bash
cd backend
npm run dev
```

**Terminal 2 — React:**

```bash
cd client
npm run dev
```

Open **http://localhost:5173**

Health check: `GET http://localhost:5000/health` → `{"status":"ok"}`

---

## 5. User guide

### 5.1 Register and login

1. Go to **Register**, enter name, email, password (min 6 chars).
2. If email matches `ADMIN_EMAIL`, account role is **admin**.
3. Login stores a JWT in `localStorage`; API calls send `Authorization: Bearer <token>`.

### 5.2 Subscribe to a team

1. On the home dashboard, pick a team.
2. (Optional) Check fields to watch — leave all unchecked to get alerts on **any** field change.
3. Click **Subscribe**.

### 5.3 Notifications

- **Live:** Header shows **Live** when Socket.io is connected; new rows appear instantly.
- **Persistent:** Notification documents stay in MongoDB; list loads on login via `GET /api/notifications`.
- **Mark read** per item or **Mark all read**.

### 5.4 Unsubscribe

Click **Unsubscribe** on a subscribed team.

---

## 6. Admin guide

1. Register/login with `ADMIN_EMAIL`.
2. Open **Admin** in the header.
3. Enter new values for team fields and **Save changes**.
4. Subscribed users receive notifications (field-filtered if they chose specific fields).

### 6.1 CLI update (no HTTP)

From `backend/` with `.env` set:

```bash
node scripts/updateTeam.js CSK points=14 wins=7
```

This updates MongoDB directly and still triggers the change stream (same as admin API).

### 6.2 Reseed IPL teams

```bash
npm run seed
```

Upserts all 10 IPL teams; safe to run multiple times.

---

## 7. API reference (summary)

Base URL: `http://localhost:5000`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | `{ name, email, password }` |
| POST | `/api/auth/login` | No | `{ email, password }` |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/teams` | Bearer | List teams + watchable fields |
| GET | `/api/subscriptions` | Bearer | User subscriptions |
| POST | `/api/subscriptions` | Bearer | `{ teamId, fields?: string[] }` |
| DELETE | `/api/subscriptions/:teamId` | Bearer | Unsubscribe |
| GET | `/api/notifications` | Bearer | List + unread count |
| PATCH | `/api/notifications/:id/read` | Bearer | Mark one read |
| POST | `/api/notifications/read-all` | Bearer | Mark all read |
| PATCH | `/api/admin/teams/:id` | Admin | Update team fields |

**WebSocket:** connect to `VITE_SOCKET_URL` with Socket.io, `auth: { token: "<jwt>" }`, event `notification` payload = notification document.

---

## 8. Demo script (for video)

1. Start backend + client; show `npm run seed` once.
2. Browser A: register `fan@test.com`, subscribe to CSK with only **points** checked.
3. Browser B: register `ADMIN_EMAIL`, open Admin, set CSK points to `12`, save.
4. Browser A: show instant notification and updated points.
5. Log out Browser A, change CSK **captain** as admin → fan should **not** get that alert (field filter).
6. Log in Browser A → past notifications still visible; change **points** again → new alert.

---

## 9. Production notes (brief)

- Use strong `JWT_SECRET` and HTTPS.
- Set `CLIENT_URL` to production frontend origin.
- Atlas IP allowlist / VPC for database access.
- Run API behind a process manager (PM2, systemd).
- Build client: `cd client && npm run build` and serve `dist/` via nginx or static host.

---

## 10. Troubleshooting

| Issue | Fix |
|-------|-----|
| Change stream error / no live updates | Atlas cluster must be replica set; standalone local Mongo without replica set will not work |
| Socket shows Offline | Check `CLIENT_URL`, CORS, JWT not expired, firewall |
| No teams | Run `npm run seed` |
| Admin link missing | Register with email exactly matching `ADMIN_EMAIL` |
| 401 on API | Login again; token in localStorage |