# Stadium Ticket Booking System (MERN)

Full-stack stadium seat booking app rebuilt with **React + Node.js + Express + MongoDB**.

## Roles
- **fan**: view matches, pick a seat on the stadium map, buy tickets (max 4 per match), view own tickets/QR codes.
- **gate_staff**: create matches and seats, view tickets, scan QR codes at the gate, view sales analytics.

## Folder structure
```
stadium-booking-mern/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # route handlers
│   │   ├── middleware/      # auth + role middleware
│   │   ├── models/          # Mongoose models (User, Match, Seat, Ticket)
│   │   ├── routes/          # Express routes
│   │   ├── utils/           # QR code generation
│   │   └── server.js        # app entry point
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── frontend/                # React (Vite) app
│   ├── src/
│   │   ├── App.jsx          # router + shell layout
│   │   ├── main.jsx         # entry point
│   │   ├── styles.css       # shared styles
│   │   ├── components/      # ProtectedRoute
│   │   ├── lib/             # api, auth clients
│   │   └── pages/           # route pages
│   │       ├── LoginPage.jsx
│   │       ├── MatchesPage.jsx
│   │       ├── MatchDetailPage.jsx
│   │       ├── MyTicketsPage.jsx
│   │       ├── ScanPage.jsx
│   │       └── AnalyticsPage.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
└── README.md
```

## Pages
| Path | Who | Purpose |
|------|-----|---------|
| `/` | all | landing page with fan and gate staff information |
| `/login` | all | sign up / log in (fan or gate_staff) |
| `/matches` | all | match list; staff can create matches and seats |
| `/matches/:id` | all | match detail + stadium seat map + buy ticket |
| `/my-tickets` | fan | own tickets with QR codes |
| `/scan` | gate_staff | validate ticket QR at the gate |
| `/analytics` | gate_staff | sales per section |

## Run commands

### Backend (Node + Express)
```powershell
cd stadium-booking-mern/backend
npm install
copy .env.example .env
# edit backend/.env with your MongoDB URI + JWT secret
npm run dev   # http://localhost:5000
```

### Frontend (React + Vite)
```powershell
cd stadium-booking-mern/frontend
npm install
copy .env.example .env
npm run dev   # http://localhost:5173
```

### MongoDB
1. Install MongoDB locally (or use MongoDB Atlas).
2. Set `MONGO_URI` in `backend/.env` (e.g. `mongodb://localhost:27017/stadium_booking`).

## Notes
- Auth is JWT-based (no Supabase). Passwords are hashed with bcrypt.
- QR codes are generated server-side with the `qrcode` package.
- Backend proxies `/api` to `http://localhost:5000` in Vite dev mode.
