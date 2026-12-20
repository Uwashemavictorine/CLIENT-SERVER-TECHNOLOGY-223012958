# Stadium Ticket Booking System

Full-stack stadium seat booking app.

## Roles
- **fan**: view matches, pick a seat on the stadium map, buy tickets (max 4 per match), view own tickets/QR codes.
- **gate_staff**: create matches and seats, view tickets, scan QR codes at the gate, view sales analytics.

## Folder structure
```
.
├── backend/                 # Django + DRF API
│   ├── api/                 # app: views, auth, permissions, urls
│   ├── stadium_backend/     # Django project settings/urls
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/                # React (Vite) app
│   ├── src/
│   │   ├── App.jsx          # router + shell layout
│   │   ├── main.jsx         # entry point
│   │   ├── styles.css       # shared styles
│   │   ├── components/      # shared components (ProtectedRoute)
│   │   ├── lib/             # api, auth, supabase clients
│   │   └── pages/           # route pages
│   │       ├── LoginPage.jsx
│   │       ├── LandingPage.jsx
│   │       ├── MatchesPage.jsx
│   │       ├── MatchDetailPage.jsx
│   │       ├── MyTicketsPage.jsx
│   │       ├── ScanPage.jsx
│   │       ├── AnalyticsPage.jsx
│   │       └── NotFoundPage.jsx
│   ├── index.html
│   ├── package.json
│   └── .env.example
├── supabase/
│   └── schema.sql           # tables, constraints, trigger, sample data, RLS
├── AGENTS.md                # this file
├── README.md                # full setup + usage guide
└── .gitignore
```

## Pages
| Path | Who | Purpose |
|------|-----|---------|
| `/` | all | landing page |
| `/login` | all | sign up / log in (fan or gate_staff) |
| `/matches` | all | match list; staff can create matches and seats |
| `/matches/:id` | all | match detail + stadium seat map + buy ticket |
| `/my-tickets` | fan | own tickets with QR codes |
| `/scan` | gate_staff | validate ticket QR at the gate |
| `/analytics` | gate_staff | sales per section |
| `*` | all | 404 page |

## Run commands

### Backend (Django)
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# edit backend/.env with your Supabase DB + Auth values
python manage.py runserver   # http://localhost:8000
```

### Frontend (React + Vite)
```powershell
cd frontend
npm install
copy .env.example .env
# edit frontend/.env with VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_URL
npm run dev   # http://localhost:5173
```

### Supabase
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Enable Email provider in Authentication > Providers (disable "Confirm email" for easy local testing).
4. Copy Project URL, anon key, and JWT secret into the env files.

## Notes
- No lint/typecheck/test tooling is configured yet. Commands above are the dev server entry points.
- Backend verifies Supabase JWTs (local via `SUPABASE_JWT_SECRET`, or via Supabase `/auth/v1/user` fallback).
- Backend connects directly to Supabase Postgres (bypasses RLS); frontend talks to the Django API, not Supabase directly.
