# 🛟 SupportDesk CRM

A full-stack Customer Support Ticketing System built for the Datastraw Technologies internship assessment.

## Live Demo
🔗 **[Deployed App URL]** — _Add after deployment_
🎥 **[Demo Video]** — _Add after recording_
📁 **[GitHub Repo]** — _Add after pushing_

---

## Tech Stack

| Layer      | Technology            | Why                                              |
|------------|-----------------------|--------------------------------------------------|
| Frontend   | React 18 + Vite       | Fast HMR, modern component model                 |
| Routing    | React Router v6       | Client-side SPA routing                          |
| Styling    | Custom CSS (dark UI)  | Full control, no framework overhead              |
| Backend    | Node.js + Express     | Lightweight REST API, easy deployment            |
| Database   | JSON file (db.json)   | Zero-config, portable, perfect for MVP           |
| Deploy     | Railway / Render      | One-click deploys, free tier available           |

---

## Features

### Core (All 5 Required)
1. **Create Tickets** — Customer name, email, subject, description, priority; auto-generated `TKT-XXXX` ID and timestamp
2. **List All Tickets** — Paginated table with ID, name, subject, priority, status, and last-updated time
3. **Search** — Live search (debounced 300ms) across name, email, ticket ID, subject, and description
4. **Filter by Status** — Open / In Progress / Closed, with count summary
5. **View & Update Tickets** — Full detail view; update status and priority with one click; add timestamped internal notes

### Extra Features (Above Expectations)
- **Priority levels** — High / Medium / Low with color-coded badges
- **Dashboard** — Stats cards (total, open, in progress, closed), priority breakdown, recent tickets table
- **Delete Ticket** — Removes ticket and all associated notes
- **Responsive UI** — Mobile-friendly with collapsible sidebar
- **Real-time feedback** — Toast notifications for all actions
- **Filter by Priority** — Combine with status filters

---

## API Endpoints

```
POST   /api/tickets              Create a new ticket
GET    /api/tickets              List tickets (search, status, priority, sort)
GET    /api/tickets/:ticket_id   Get ticket detail with notes
PUT    /api/tickets/:ticket_id   Update status, priority, add note
DELETE /api/tickets/:ticket_id   Delete a ticket
GET    /api/stats                Dashboard stats (counts, priority breakdown, trend)
```

### Example Requests

```bash
# Create a ticket
curl -X POST http://localhost:3001/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"customer_name":"John Doe","customer_email":"john@example.com","subject":"Login broken","description":"Cannot log in after password reset.","priority":"High"}'

# Search tickets
curl "http://localhost:3001/api/tickets?search=login&status=Open"

# Update status + add note
curl -X PUT http://localhost:3001/api/tickets/TKT-0001 \
  -H "Content-Type: application/json" \
  -d '{"status":"In Progress","note":"Investigating the auth service logs."}'
```

---

## Database Schema

**Tickets** (stored in `backend/db.json`)
```
ticket_id      TEXT  — Auto-generated: TKT-0001, TKT-0002, ...
customer_name  TEXT
customer_email TEXT
subject        TEXT
description    TEXT
status         TEXT  — Open | In Progress | Closed
priority       TEXT  — High | Medium | Low
created_at     ISO timestamp
updated_at     ISO timestamp
```

**Notes** (same file, `notes` array)
```
id         UUID
ticket_id  FK → tickets.ticket_id
note_text  TEXT
created_at ISO timestamp
```

---

## Setup & Run Locally

### Prerequisites
- Node.js 18+ and npm

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/your-username/supportdesk-crm.git
cd supportdesk-crm

# 2. Install backend dependencies
cd backend && npm install && cd ..

# 3. Install frontend dependencies
cd frontend && npm install && cd ..

# 4. Start backend (port 3001)
cd backend && npm start

# 5. In a new terminal, start frontend (port 5173)
cd frontend && npm run dev
```

Open http://localhost:5173

---

## Deployment (Railway — Recommended)

### Option A: Full-stack on Railway
1. Push to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select the repo
4. Set root directory to `backend/`
5. Add env var: `PORT=3001`
6. Build frontend first: `cd frontend && npm run build` — copy `dist/` into `backend/frontend/dist/`
7. Railway auto-detects `npm start`

### Option B: Separate deployments
- **Backend** → Railway (set `PORT` env var)
- **Frontend** → Vercel (set `VITE_API_URL=https://your-backend.railway.app/api`)

---

## Project Structure

```
supportdesk-crm/
├── backend/
│   ├── server.js          # Express API + all endpoints
│   ├── db.json            # Auto-created on first run (gitignored)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Router + layout
│   │   ├── api.js             # API client utilities
│   │   ├── index.css          # Full design system
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   └── ui.jsx         # Badges, Toast, Loading, EmptyState
│   │   └── pages/
│   │       ├── Dashboard.jsx
│   │       ├── TicketList.jsx
│   │       ├── NewTicket.jsx
│   │       └── TicketDetail.jsx
│   ├── index.html
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Approach & Decisions

- **No ORM / no binary SQLite** — Used a JSON file database to avoid native module compilation issues on any platform. For production scale, swap in PostgreSQL + Prisma with minimal code changes (same API shape).
- **Monorepo structure** — Backend serves the built frontend in production, so only one service needs to be deployed.
- **Debounced live search** — 300ms delay prevents excessive API calls while typing.
- **Optimistic UI** — Status/priority updates reflect immediately; notes append without a full reload.

---

## What I'd Add With More Time

- JWT authentication (login / role-based access: Admin, Agent)
- Ticket assignment to agents
- Email notifications on status change (Nodemailer / SendGrid)
- Pagination on the tickets table
- CSV export of filtered tickets
- PostgreSQL for production-grade persistence
- Unit tests (Jest + Supertest for API, React Testing Library for UI)
