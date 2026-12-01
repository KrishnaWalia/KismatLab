# KismatLab (`kismatlab.`)

**Stop Swiping. Date Different.**

KismatLab is a full-stack PERN + Neon PostgreSQL compatibility-first matchmaking and date-planning app styled in a **Kinetic Editorial Dark** design system (`#0B0B0D` obsidian, `#141417` charcoal, `#F5F5F0` alabaster, `#FF3B5C` crimson, `#CCFF00` cyber lime).

---

## Core Features

- **Asymmetric Kinetic Landing & Quick-Demo Pass**: Parallax editorial hero photography, masked `Syne` display typography, infinite cyber-lime marquee, interactive 3-slider calibration preview, and a 3D-tilting **1-Click Demo QR Card**.
- **15-Vector Lifestyle Telemetry Deck**: Two-step onboarding + live taste recalibration across *Social Energy*, *Food*, *Budget*, and *Adventure*, with dynamic morphing trait badges, `01 / 15` monospace telemetry counter, and a live SVG persona radar.
- **Hyper-Local 30–40 km Geo-Radar HUD**: Real PostgreSQL `cube` + `earthdistance` (`ll_to_earth`, `earth_box`, `earth_distance`) filtering paired with mean-centred Cosine Similarity ranking, concentric live GPS radar blips, and an out-of-range exclusion proof strip.
- **Red-String Constellation Gatekeeper**: 5-question taste-prediction mini-game built from the match's `taste_vector` with glowing crimson-to-lime SVG `pathLength` laser lines, confetti bursts, and seamless unlock into the workspace.
- **Split-Screen Workspace & VIP Boarding Passes**: Dark-mode Recharts compatibility radar, dual-score *Where You Click* / *Where You Compromise* comparison bars, interactive 3-stage future scope timeline, real-time Socket.io chat with persona reply simulation, **Boarding-Pass Midpoint Restaurant Deals**, 48-hour **Weekend Blender** (per-slot Shuffle), **Dream Trip Blender**, and holographic **Redeemable `SYNC-XXXX` QR Date Passes**.

---

## Tech Stack

- **Frontend (`/client`)**: React 18, Vite 6, Tailwind CSS v4, Framer Motion, `canvas-confetti`, Lucide Icons, Recharts, `socket.io-client`, `qrcode`.
- **Backend (`/server`)**: Node.js, Express, Socket.io, Drizzle ORM, `@neondatabase/serverless` (with automatic self-healing embedded `@electric-sql/pglite` fallback if `DATABASE_URL` is unset).
- **Database & Geospatial**: Neon Serverless PostgreSQL (`cube` + `earthdistance` extensions + `users_geo_idx` GiST index) and 15-element `INTEGER[]` taste vectors.

---

## Folder Structure

```text
KismatLab/
├── package.json                     # Root npm workspaces (`client`, `server`) & scripts
├── vercel.json                      # Vercel SPA + /api/index serverless routing
├── .gitignore
├── README.md
├── api/
│   └── index.js                     # Vercel Serverless Function entrypoint (Express)
├── client/
│   ├── .env.example
│   ├── index.html                   # Syne, Plus Jakarta Sans & JetBrains Mono fonts
│   ├── package.json
│   ├── vite.config.js               # Proxies /api and /socket.io -> http://localhost:4000
│   ├── public/images/
│   │   ├── hero-cafe.jpg            # Candid editorial hero photograph
│   │   └── hero-drive.jpg           # Twilight mountain overlook hero photograph
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── lib/
│       │   ├── api.js               # Typed REST client
│       │   ├── avatar.js            # Dark-editorial backdrops, badges & INR/time formatters
│       │   └── socket.js            # Socket.io singleton
│       └── components/
│           ├── AnimatedNumber.jsx   # Spring-interpolated telemetry counters
│           ├── MagneticButton.jsx   # Pointer-pull magnetic pill buttons
│           ├── Navbar.jsx           # Floating alabaster pill nav + live DB telemetry pill
│           ├── LandingView.jsx      # Parallax editorial hero, QR card, marquee & sandbox
│           ├── OnboardingView.jsx   # 15-vector Lifestyle Telemetry Deck & live radar
│           ├── TasteTuneModal.jsx   # Live vector recalibration modal
│           ├── DashboardView.jsx    # 30–40km Radius HUD & staggered kinetic match cards
│           ├── GeoRadarMap.jsx      # Live relative-GPS sonar SVG radar
│           ├── ConnectDotsModal.jsx # SVG pathLength red-string constellation mini-game
│           ├── WorkspaceView.jsx    # Split-screen desktop / tabbed mobile workspace
│           ├── CompatibilityPanel.jsx # Dark Recharts Radar + dual-score bars + timeline
│           ├── ChatPanel.jsx        # Real-time Socket.io chat + confirmed Date Pass cards
│           ├── DateTripDrawer.jsx   # Boarding-pass restaurant deals, 48h Weekend & Dream Trip
│           ├── QrPassModal.jsx      # Holographic alabaster/obsidian QR Date Pass modal
│           ├── AuthModal.jsx        # Email + password sign-in & account creation modal
│           └── DbStatusModal.jsx    # Live Neon / PostgreSQL telemetry & setup modal
└── server/
    ├── .env.example                 # Neon DATABASE_URL template
    ├── drizzle.config.js
    ├── package.json
    └── src/
        ├── env.js                   # Priority loader (.env.local & .env)
        ├── index.js                 # Express + Socket.io server + static client/dist serving
        ├── socket.js                # Real-time room & invite card handlers
        ├── db/
        │   ├── check.js             # CLI DB + earthdistance verification (`npm run db:check`)
        │   ├── client.js            # Neon serverless Pool (or self-healing PGlite fallback)
        │   ├── schema.sql           # cube + earthdistance DDL + tables + GiST index
        │   ├── schema.js            # Drizzle ORM table definitions
        │   ├── seedData.js          # Demo user + 15 local + 2 >50km profiles + 8 restaurants
        │   └── seed.js              # Reset & seed script (`npm run seed`)
        ├── data/
        │   └── planning.js          # Tricity weekend activities & 3-day getaway destinations
        ├── lib/
        │   ├── auth.js              # scrypt password hashing & Bearer session tokens
        │   ├── geo.js               # Spherical midpoint & Haversine distance helpers
        │   ├── persona.js           # Taste-grounded partner reply simulator
        │   ├── planner.js           # Weekend Blender, Dream Trip Blender & restaurant fit
        │   └── taste.js             # Mean-centred cosine similarity, radar, scope & quiz builder
        ├── routes/
        │   ├── auth.js              # /api/auth/* (register, login, me, logout)
        │   ├── users.js             # /api/users/*
        │   ├── matches.js           # /api/matches/*
        │   └── planning.js          # /api/restaurants/*, /api/bookings, /api/plans/*
        └── services/
            └── index.js             # Shared SQL geo queries, match ranking, vouchers
```

---

## Setup & Running Locally

### 1. Install Dependencies
From the root directory (`KismatLab/`):

```bash
npm run install:all
```

### 2. Configure Neon PostgreSQL (`.env.local` or `server/.env`)
Open the root `.env.local` file (or copy `server/.env.example` to `server/.env`) and paste your Neon pooled connection string:

```env
DATABASE_URL=postgresql://user:pass@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
REQUIRE_NEON=false
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
```

> **Zero-config local fallback:** If `DATABASE_URL` is left blank/placeholder and `REQUIRE_NEON` is not `true`, the server boots an embedded PostgreSQL instance (`@electric-sql/pglite`) with the exact same `cube` and `earthdistance` extensions so you can test immediately without credentials. Set `REQUIRE_NEON=true` in production to enforce Neon strictly. Both `.env.local` and `.env` (in `server/` or root) are loaded automatically (`server/.env.local` → `.env.local` → `server/.env` → `.env`).

Verify connectivity & extensions, then seed the database:

```bash
# Check PostgreSQL connection, cube + earthdistance extensions, and row counts
npm run db:check

# Optional: sync schema.js via Drizzle Kit when connected to Neon
npm run db:push --prefix server

# Seed demo user (Rehaan), 15 local Tricity profiles, 2 >50km out-of-range profiles, and 8 partner restaurants
npm run seed
```

### 3. Start Dev Servers (Client + Server)

```bash
npm run dev
```

- **Frontend (Vite)**: `http://localhost:5173`
- **API & Socket.io (Express)**: `http://localhost:4000`

For production builds:

```bash
npm run build
npm start
```

### 4. Deploying Full-Stack to Vercel (Client + Serverless API + Neon DB)
This repository uses npm workspaces (`client` + `server`) and includes [vercel.json](vercel.json) plus the Express serverless entrypoint [api/index.js](api/index.js).

1. Import the GitHub repo in **Vercel** (keep Root Directory empty / repo root `.`).
2. Under **Settings → Environment Variables**, add:
   - `DATABASE_URL` — your pooled **Neon Serverless PostgreSQL** connection string (`?sslmode=require`)
   - `REQUIRE_NEON` — `true`
3. Deploy — Vercel installs workspace dependencies at the root (`npm install`), builds `client/dist`, routes `/api/*` to `api/index.js` (auto-initializing `earthdistance` and seeding demo profiles/restaurants on first boot), and runs chat/date invites seamlessly via REST sync.

---

## REST API & Socket.io Reference

### REST Endpoints
- `GET /api/health` — Returns `{ ok, db, host, pgVersion, extensions, counts }`.
- `POST /api/auth/register` — Creates an account (`email`, `password` hashed with `scrypt`) and returns `{ token, user }`.
- `POST /api/auth/login` — Authenticates `email` + `password` directly from PostgreSQL and returns `{ token, user }`.
- `GET /api/auth/me` & `POST /api/auth/logout` — Hydrates or revokes the active Bearer session token in `sessions`.
- `GET /api/users/meta` — Neighbourhood coordinates, 4 categories, 15 slider prompts, demo vector.
- `POST /api/users/onboard` — Create/update a user with GPS coordinates, radius (`30–40`), and 15-element `tasteVector`.
- `POST /api/users/demo-login` — Sign in with the deterministic Chandigarh demo user (`Rehaan`).
- `GET /api/users/:id` & `PATCH /api/users/:id` — Fetch or update `matchRadiusKm` / `tasteVector`.
- `GET /api/matches/:userId?radius=30..40` — Filters strictly by `earth_box` + `earth_distance <= radius` and `age BETWEEN (u.age - 2) AND (u.age + 2)`, ranks top 5 by Cosine Similarity, and returns `outOfRange` / `outOfAge` lists.
- `GET /api/matches/:matchId/quiz?viewer=` — Generates 5 intuition questions from the partner's `tasteVector`.
- `POST /api/matches/:matchId/quiz/answer` — Grades an intuition answer and returns the partner's rating insight.
- `POST /api/matches/:matchId/unlock` — Marks `dots_unlocked = true` once all 5 questions are answered.
- `GET /api/matches/:matchId/report?viewer=` — Radar chart data, *Where You Click*, *Where You Compromise*, and 3-tier *Future Scope Outlook*.
- `GET /api/matches/:matchId/messages` — Message history persisted in PostgreSQL.
- `POST /api/matches/:matchId/simulate-reply` — Emits typing + persona-grounded reply over Socket.io for single-device demos.
- `GET /api/restaurants/midpoint?matchId=&viewer=&radius=10` — Midpoint partner restaurants ranked by cuisine, budget, and distance.
- `POST /api/bookings` — Creates a confirmed booking and unique `SYNC-XXXX` voucher + QR payload.
- `GET /api/plans/:matchId/weekend?viewer=` — 48-hour Saturday/Sunday compromise schedule with candidate activities per slot.
- `GET /api/plans/:matchId/trip?viewer=` — 3-day destination compromise planner with itinerary and INR per-person budget split.

### Socket.io Events
- `join_match_room` `{ matchId, userId }`
- `send_message` `{ matchId, senderId, content, messageType, metadata }` → broadcasts `new_message`
- `propose_date_card` `{ matchId, senderId, restaurantId, scheduledTime }` → persists booking (`proposed`) and broadcasts `new_message`
- `accept_date_card` `{ matchId, messageId, accepterId }` → confirms booking with `SYNC-XXXX` voucher + QR payload and broadcasts `message_updated`
- `typing` `{ matchId, userId, isTyping }`
