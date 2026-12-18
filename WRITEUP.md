# Write-Up: IPL Real-Time Notification System

## Problem restatement

Build a service where users register, subscribe to IPL teams, and are notified in **real time** when an administrator changes data in MongoDB. Notifications must **persist** so users see history after logging in again. Bonus: subscribe at **field** level, not only whole documents.

---

## Approach I chose

**MongoDB Change Streams** on the `teams` collection + **persist notifications in MongoDB** + **Socket.io** to push to logged-in clients.

Flow:

```
Admin/API/script updates Team document
        ↓
Change Stream event (updateDescription.updatedFields)
        ↓
Find subscriptions for that team → filter by field list
        ↓
Insert Notification documents (per user)
        ↓
Emit Socket.io to room user:<userId>
```

This matches the assignment literally: subscribers react to **database changes**, not to a custom “notify” endpoint that could get out of sync with DB truth.

---

## Options considered

### 1. Polling (`setInterval` + `GET /teams`)

- **Pros:** Works on any MongoDB deployment.
- **Cons:** Not real-time, wasteful, bad UX for “notification system” wording.
- **Verdict:** Discarded for core delivery; fine only as fallback (not implemented to keep scope small).

### 2. Mongoose middleware (`post('save')`) only

- **Pros:** Simple, no change stream requirement.
- **Cons:** Fires only through Mongoose in **this** Node app. Admin **scripts** that use the driver still work if they go through Mongoose, but any external tool writing to Mongo would be missed. Change streams cover **all** writers uniformly.
- **Verdict:** Used change streams as primary; Mongoose remains the main write path for API/scripts.

### 3. Redis Pub/Sub or Kafka between API and websocket layer

- **Pros:** Scales to many API instances.
- **Cons:** Extra infrastructure for a take-home; change stream already gives a single logical event source.
- **Verdict:** Discarded for this project size; noted as scale-up path.

### 4. Server-Sent Events (SSE) instead of Socket.io

- **Pros:** One-way push is enough for notifications.
- **Cons:** Socket.io is familiar, handles auth handshake cleanly, easy React hook.
- **Verdict:** Socket.io chosen for simplicity with JWT in `handshake.auth`.

### 5. GraphQL subscriptions

- **Cons:** Heavier stack than needed.
- **Verdict:** Discarded.

### 6. Field-level filtering

- **Implementation:** `Subscription.fields` is `[]` (meaning all fields) or a list like `['points','captain']`. On each change event, `updatedFields` keys from the change stream are intersected with the user’s list.
- **Source:** MongoDB change stream `updateDescription.updatedFields` — [Change Events docs](https://www.mongodb.com/docs/manual/reference/change-events/).

---

## Why Change Streams need Atlas / replica set

Change streams rely on the oplog. MongoDB **replica sets** (including Atlas M0) provide that. A single-node Mongo without replica set fails `watch()`. Atlas was specified in the brief, so this is acceptable.

References:

- [MongoDB Change Streams](https://www.mongodb.com/docs/manual/changeStreams/)
- [Node.js driver `collection.watch()`](https://www.mongodb.com/docs/drivers/node/current/usage-examples/changeStream/)

---

## Persistence vs real-time

| Concern | Solution |
|---------|----------|
| User offline | `Notification` collection stores every matched event |
| User online | Same insert, plus Socket.io `notification` event |
| Read state | `read` flag on notification documents |

So delivery is **at-least-once** at the DB layer: every matched change creates a row. WebSocket is best-effort; if disconnect, user still sees rows on next `GET /api/notifications`.

---

## Security (practical minimum)

- Passwords hashed with **bcrypt** (Mongoose pre-save).
- **JWT** for REST and socket auth.
- Admin routes guarded by `role === 'admin'`.
- First admin via `ADMIN_EMAIL` on register (simple for demo; production might use invite-only or DB seed).

---

## Stack alignment with requirements

| Requirement | Choice |
|-------------|--------|
| Node.js | Express 4 |
| MongoDB | Mongoose 8 models |
| React | Vite 5 |
| CSS | Tailwind 3 |
| Real-time | Socket.io 4 |

---

## Sources and reading used

1. MongoDB Change Streams — official manual (linked above).
2. Mongoose docs — schemas, middleware, `findOneAndUpdate`.
3. Socket.io authentication — passing JWT in `auth` object on client connect.
4. Express + JWT pattern — common middleware approach (jsonwebtoken package docs).

No code was copied from third-party repos; structure follows usual small full-stack patterns.

---

## What I would add with more time

- Horizontal scale: Redis adapter for Socket.io + single change stream consumer worker.
- Retry/resume token for change stream after process restart.
- Integration tests with MongoDB Memory Server (replica set mode).
- Rate limiting on auth routes.

For this submission, the codebase stays small: one change stream listener, clear routes, and readable React pages.

---

## Self-check against assignment checklist

| Item | Done |
|------|------|
| User registration | Yes |
| Subscribe to IPL team | Yes |
| Real-time notifications | Yes (change stream + Socket.io) |
| Admin changes via API | Yes (`/api/admin/teams/:id`) |
| Admin/scripts | Yes (`scripts/updateTeam.js`) |
| Persistent when logged out | Yes (`Notification` model) |
| Field-level subscription | Yes (`fields` on subscription) |
| Write-up | This document |
| Usage manual | `USAGE_MANUAL.md` |