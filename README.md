# Stadium Ticket Booking System

A simple full-stack project for booking stadium seats.

- **Frontend:** React (Vite) + Supabase Auth
- **Backend:** Django + Django REST Framework
- **Database/Auth:** Supabase (Postgres + Auth)

## Roles
- **fan**: can view matches, pick a seat on the stadium map, buy tickets (max 4 per match), and view own tickets/QR codes.
- **gate_staff**: can create matches, view tickets, scan QR codes at the gate, and view sales analytics.

## What is implemented (matches the assignment)
- **Tables (Supabase/Postgres):** `matches(title, match_date)`, `seats(section, row_no, number)`, `tickets(match_id, seat_id, fan_id)`
  - Primary keys, foreign keys, NOT NULL rules
  - Unique constraint on `(match_id, seat_id)` in `tickets` (a seat is sold once per match)
  - Unique constraint on `(section, row_no, number)` in `seats`
  - 10 sample rows for `matches` and 10 sample rows for `seats` (see `supabase/schema.sql`)
- **Backend APIs (Django):**
  - `GET/POST /api/matches/`, `GET/PATCH/DELETE /api/matches/<id>/`
  - `GET/POST /api/seats/`, `GET/DELETE /api/seats/<id>/`
  - `GET/POST /api/tickets/`, `GET /api/tickets/<id>/`
  - `POST /api/tickets/scan/` (gate scans QR code)
  - `GET /api/analytics/sales-per-section/` (sales per section, optional `?match_id=`)
  - Server rules enforced:
    - a seat is sold once per match
    - a fan can buy at most 4 tickets per match
    - gate staff scans QR code (and a QR can only be scanned once)
  - Returns **400** for bad input and **404** for missing records
- **Frontend pages (React):**
  - Matches list page + create-match form (staff)
  - Match detail page (includes stadium section map seat picker)
  - My Tickets page (fan)
  - Gate Scan page (staff)
  - Analytics page (staff)
  - Loading, empty, and error states included
- **Auth & integration:**
  - Sign up / log in with Supabase Auth
  - Frontend sends `Authorization: Bearer <access_token>` to Django
  - Django verifies the token and checks the user's role from `public.profiles` before allowing each action

## Project structure
```text
.
├── backend/                 # Django API
│   ├── api/                 # endpoints, auth, permissions
│   ├── stadium_backend/     # Django settings/urls
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/                # React (Vite) app
│   ├── src/
│   ├── package.json
│   └── .env.example
├── supabase/
│   └── schema.sql           # tables, constraints, trigger, sample data, RLS
└── README.md
```

## 1) Prerequisites
- Node.js 18+ (you already have Node)
- Python 3.10+ (tested with Python 3.12)
- A Supabase project (free tier is fine)

## 2) Supabase setup (database + auth)
1. Create a new project in Supabase.
2. Open **SQL Editor** in Supabase and run the contents of:
   - `supabase/schema.sql`
   This creates tables, constraints, the profile trigger, and inserts 10 sample matches + 10 sample seats.
3. In **Authentication > Providers > Email**, make sure Email is enabled.
   - For easy local testing, you can disable "Confirm email" (so signup logs in immediately).
4. Get your Supabase keys (Project Settings > API):
   - Project URL
   - `anon` public key
   - JWT Secret (Project Settings > API > JWT Settings) — recommended for backend token verification
5. Get your database connection details (Project Settings > Database):
   - host, database name, user, password, port

> Note: The `tickets` sample rows are not auto-inserted because they require real fan user IDs. You can buy tickets through the app after signing up as a fan.

## 3) Backend setup (Django)
1. Open a terminal in the `backend` folder:
   ```powershell
   cd backend
   ```
2. Create and activate a virtual environment:
   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Create your env file:
   ```powershell
   copy .env.example .env
   ```
5. Edit `backend/.env` and fill in your Supabase values:
   - `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PORT`
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`

6. Run the Django server:
   ```powershell
   python manage.py runserver
   ```
   Backend will run at `http://localhost:8000`.

### Backend API quick reference
- `GET /api/health/` - health check
- `GET /api/me/` - current user (requires token)
- `GET /api/matches/` - list matches
- `POST /api/matches/` - create match (gate_staff)
- `GET /api/matches/<id>/` - match detail
- `PATCH /api/matches/<id>/` - update match (gate_staff)
- `DELETE /api/matches/<id>/` - delete match (gate_staff)
- `GET /api/seats/?match_id=1` - list seats (includes `is_sold` when `match_id` is provided)
- `POST /api/seats/` - create seat (gate_staff)
- `GET /api/tickets/` - list tickets (fan sees own, staff sees all)
- `POST /api/tickets/` - buy ticket (fan) body: `{ "match_id": 1, "seat_id": 2 }`
- `POST /api/tickets/scan/` - scan QR (gate_staff) body: `{ "qr_code": "..." }`
- `GET /api/analytics/sales-per-section/?match_id=1` - sales per section

## 4) Frontend setup (React)
1. Open a second terminal in the `frontend` folder:
   ```powershell
   cd frontend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Create your env file:
   ```powershell
   copy .env.example .env
   ```
4. Edit `frontend/.env`:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   VITE_API_URL=http://localhost:8000/api
   ```
5. Start the dev server:
   ```powershell
   npm run dev
   ```
   Frontend will run at `http://localhost:5173`.

## 5) How to use (demo flow)
1. Open the frontend and **Sign up** as a **fan**.
2. Log in and go to **Matches**.
3. Open a match, pick a section and an available seat on the map, then click **Buy this ticket**.
4. Go to **My Tickets** to see the QR code.
5. Log out, sign up/log in as **gate_staff**.
6. Go to **Scan** and paste the QR code to validate entry.
7. Go to **Analytics** to see sales per section.

## Server-side rules (enforced in Django)
- **Seat sold once per match:** checked in a transaction and protected by DB unique constraint (`tickets_match_seat_unique`).
- **Fan can buy at most 4 tickets per match:** counted on the server before insert.
- **Gate scans QR code:** `POST /api/tickets/scan/` validates the QR, rejects already-scanned tickets, and records `scanned_at`/`scanned_by`.
- **Role checks:** endpoints require auth and enforce role (`fan` or `gate_staff`) before allowing actions.
- **Errors:** invalid input returns `400`, missing records return `404`.

## Database notes (SQL)
The schema is in `supabase/schema.sql`. It includes:
- `profiles` table (links to `auth.users`, stores role)
- `matches`, `seats`, `tickets` tables
- FKs, NOT NULLs, CHECKs
- unique `(match_id, seat_id)` on tickets
- unique `(section, row_no, number)` on seats
- trigger to auto-create a profile when a user signs up
- sample data (10 matches, 10 seats)

## Plans / future improvements
- Add seat management UI for staff (create/delete seats from the app)
- Add ticket cancellation/refund flow
- Add match image, teams, and stadium layout configuration
- Use Supabase RLS policies more deeply for direct-client reads/writes
- Add pagination and search for matches/tickets
- Add automated tests (Django API tests + React component tests)
- Deploy backend (Render/Railway) and frontend (Vercel/Netlify)

## Troubleshooting
- **401/Invalid token**: confirm `SUPABASE_URL`, `SUPABASE_JWT_SECRET` (or ANON key fallback) in `backend/.env`.
- **DB connection error**: confirm Supabase DB host/user/password/port and that your IP is allowed (Supabase allows by default).
- **CORS error**: backend uses `CORS_ALLOW_ALL=True` for local dev; make sure backend is running on port 8000.
- **Profile/role missing**: re-run `schema.sql` (trigger section) or log in again; backend also auto-creates a profile row on first authenticated request.
