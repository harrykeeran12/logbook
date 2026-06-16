# PlaneTracker

A flight-logging system for small flying schools. Manage pilots, aircraft, and flight hours through a web browser.

Built with **TypeScript + Node.js + Express** (backend), **React + Vite + Tailwind CSS** (frontend), and **MySQL + Prisma** (database).

## Features

- **Pilots** — Register and manage pilots with unique names.
- **Aircraft** — Register aircraft with optional 6-character hex transponder codes (Mode‑S/ADSB).
- **Flight Logs** — Record completed flights (pilot, aircraft, start/end time). Duration calculated automatically.
- **Reports** — View total hours and flight counts per pilot and per aircraft.
- **Dark mode** — Toggle persisted across sessions.
- **Responsive** — Works on desktop and tablet.

## Prerequisites

- Node.js 20+
- MySQL 8+ running locally

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure database
# Edit .env with your MySQL connection string:
#   DATABASE_URL="mysql://user:password@localhost:3306/planetracker"

# 3. Create the database
mysql -u root -e "CREATE DATABASE IF NOT EXISTS planetracker"

# 4. Run Prisma migrations
npx prisma migrate dev --name init

# 5. Generate Prisma client
npx prisma generate

# 6. Start dev servers (backend on :8080, frontend on :5173)
npm run dev
```

Open http://localhost:5173 in your browser.

## Scripts

| Command              | Description                                 |
| -------------------- | ------------------------------------------- |
| `npm run dev`        | Start both backend and frontend dev servers |
| `npm run dev:server` | Start Express backend only                  |
| `npm run dev:client` | Start Vite frontend only                    |
| `npm run build`      | Build frontend + compile backend            |
| `npm start`          | Run compiled production build               |
| `npm run db:migrate` | Run Prisma migrations                       |
| `npm run db:studio`  | Open Prisma Studio (GUI database browser)   |

## API

All API endpoints return JSON.

| Method   | Path                  | Description             |
| -------- | --------------------- | ----------------------- |
| `GET`    | `/api/pilots`         | List all pilots         |
| `POST`   | `/api/pilots`         | Create a pilot          |
| `DELETE` | `/api/pilots/:id`     | Delete a pilot          |
| `GET`    | `/api/planes`         | List all aircraft       |
| `POST`   | `/api/planes`         | Create an aircraft      |
| `PUT`    | `/api/planes/:id`     | Update an aircraft      |
| `DELETE` | `/api/planes/:id`     | Delete an aircraft      |
| `GET`    | `/api/logs`           | List all flight logs    |
| `POST`   | `/api/logs`           | Create a flight log     |
| `DELETE` | `/api/logs/:id`       | Delete a flight log     |
| `GET`    | `/api/reports/pilots` | Pilot summary report    |
| `GET`    | `/api/reports/planes` | Aircraft summary report |

## Domain Model

- **Pilot** — Has a unique name. Can have many flight logs.
- **Aircraft / Plane** — Has a unique name and optional 6-char hex transponder code. Can have many flight logs.
- **Flight Log** — Records which pilot flew which aircraft, with start and end timestamps. Duration is derived (end − start).
- **Flying School** — Placeholder entity for future multi-tenancy (not yet used in UI).

Deleting a pilot or aircraft preserves historical flight logs (foreign keys set to NULL).

## Project Structure

```
src/
├── server/           # Express backend
│   ├── routes/       # API route handlers
│   ├── services/     # Business logic & validation (Zod)
│   ├── repositories/ # Data access layer (Prisma)
│   └── middleware/   # Audit logger, error handler
├── client/           # React frontend
│   ├── components/   # Shared UI components
│   ├── pages/        # Tab views (Pilots, Aircraft, Logs, Reports)
│   └── hooks/        # API client hooks
├── shared/           # Shared TypeScript types
└── server.ts         # Entry point
prisma/
├── schema.prisma     # Database schema
└── migrations/       # Migration files
```
