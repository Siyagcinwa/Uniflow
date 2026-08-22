# UniFlow — full stack

Your original `uniflow/` folder was a static frontend only (everything lived
in `localStorage`). This adds a real Node/Express backend and wires the
existing frontend up to it — same UI, same three tools, but now:

- **Accounts** are real: passwords are hashed (bcrypt) and sessions use JWTs, not a plaintext object in `localStorage`.
- **Document Checker** progress and uploaded files are saved server-side (per account, or per anonymous device if not logged in), not just remembered in the browser.
- **Digital Queue** is a real, shared, server-authoritative queue per service — your position is genuinely "how many people are ahead of you" across everyone hitting the backend, pushed to you live over Socket.IO (with a polling fallback).
- The backend also **serves the frontend** itself, so the whole app deploys as a single service = one live URL.

## Project structure

```
uniflow-fullstack/
├── server.js              Express + Socket.IO entry point, serves /api/* and public/
├── package.json
├── .env.example
├── src/
│   ├── db.js               tiny JSON-file datastore (no native deps, zero-config)
│   ├── data/servicesData.js   the SERVICES + OFFICES data (now backend-owned)
│   ├── middleware/identify.js  resolves each request to a user (JWT) or anon device
│   └── routes/
│       ├── auth.js         POST /api/auth/register, /login, GET /me
│       ├── catalog.js      GET /api/services, /api/offices
│       ├── checklist.js    GET/PUT/DELETE checklist state, POST .../upload
│       └── queue.js        POST /api/queue/join, GET /:id, POST /:id/leave, /call-next/:serviceId
├── public/                 your original frontend (index.html, style.css, app.js), lightly modified to call the API
├── data/                   db.json is created here at runtime (gitignored)
└── uploads/                uploaded documents are stored here at runtime (gitignored)
```

## Run it locally

```bash
npm install
cp .env.example .env       # edit JWT_SECRET if you want
npm start
```

Open **http://localhost:3000** — that's it, frontend and backend on one URL.

## Get a live HTTPS link for judging (fastest: Render)

1. Push this whole `uniflow-fullstack/` folder to a **public GitHub repo**.
2. Go to [render.com](https://render.com) → sign up free (no card needed) → **New +** → **Web Service** → connect your repo.
3. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free
4. Add an environment variable: `JWT_SECRET` = any long random string.
5. Click **Create Web Service**. In a minute or two you get a URL like `https://uniflow-xyz.onrender.com` — that's your live link, frontend + backend both working.

**Notes for the free tier:** it spins down after inactivity and takes ~30–60s to wake back up on the first request — hit it a couple minutes before judging starts. The JSON "database" (`data/db.json`) and any uploaded files live on the instance's local disk, which is wiped on redeploy/restart on the free tier — that's fine for a hackathon demo, but mention it if asked, and consider Render's free Postgres or a persistent disk if you need data to survive restarts.

**Alternatives**, same idea (`npm install` / `npm start`, add `JWT_SECRET`): [Railway](https://railway.app), [Fly.io](https://fly.io), [Cyclic](https://cyclic.sh).

## API reference

All endpoints are under `/api`. Every request needs *either* an `Authorization: Bearer <token>` header (once logged in) *or* an `X-Device-Id: <id>` header (the frontend generates and stores one automatically for anonymous use) — this is how the Document Checker and Queue work without forcing a login, same as the original brief.

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | `{name, studentNo, email, password}` | returns `{token, user}` |
| POST | `/api/auth/login` | `{identifier, password}` | `identifier` = email or student number |
| GET  | `/api/auth/me` | — | validates the current token |
| GET  | `/api/services` | — | the 5 services + their document lists |
| GET  | `/api/offices` | — | the 6 campus offices |
| GET  | `/api/checklist` | — | current owner's saved checklist state |
| PUT  | `/api/checklist/:serviceId/:docId` | `{ready: bool}` | ticking/unticking clears any attached file |
| POST | `/api/checklist/:serviceId/:docId/upload` | multipart, field `file` | ≤10MB, pdf/jpg/jpeg/png/doc/docx |
| DELETE | `/api/checklist/:serviceId/:docId` | — | removes the file, resets to not-ready |
| POST | `/api/queue/join` | `{serviceId}` | joins (or returns your existing) ticket |
| GET  | `/api/queue/:ticketId` | — | current position/status |
| POST | `/api/queue/:ticketId/leave` | — | cancels the ticket |
| POST | `/api/queue/call-next/:serviceId` | — | "staff" action: serves the front of that queue |

Socket.IO: connect to the same origin, `emit("subscribe", serviceId)` to join a room, listen for `queue:update` → `{serviceId, waiting: [{ticketId, number, position}, ...]}`.

## What changed in the frontend

Only `public/app.js` (and one `<script>` tag in `index.html` for the Socket.IO client) — same markup, same styles, same UX. The parts that used to only touch `localStorage` now also call the API:

- Login/Register/Logout call `/api/auth/*` and store a JWT.
- Checklist checkbox toggles → `PUT /api/checklist/...`; file picker → `POST .../upload`; remove → `DELETE`. Local `localStorage` is still kept as a fallback so the UI doesn't break if the backend is briefly unreachable.
- Queue join/leave call `/api/queue/*`; position updates arrive live via Socket.IO with a 5s polling fallback, replacing the old `setInterval` fake countdown.

## Extending further

- Swap `src/db.js` for Postgres/Mongo if you need data to survive redeploys — every other file only calls `db.read()` / `db.write()`, so that's the one file to change.
- Add a real "staff" view that calls `POST /api/queue/call-next/:serviceId` on a button click instead of relying on the automatic pacer in `server.js`.
- Gate features behind login by adding `requireAuth` (already in `src/middleware/identify.js`) to a route.
