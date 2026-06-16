# PlaneTracker

A flight-logging system for small flying schools. Manage pilots, aircraft, and flight hours through a web browser.

Built with **TypeScript + Node.js + Express** (backend), **React + Vite + Tailwind CSS** (frontend), and **MySQL + Prisma** (database).

## Features

- **Pilots** — Register and manage pilots with unique names. Inline click-to-edit.
- **Aircraft** — Register aircraft with optional 6-character hex transponder codes (Mode‑S / ADS‑B) and transponder type selector.
- **Flight Logs** — Record completed flights (pilot, aircraft, start/end time, category, debrief notes). Duration calculated automatically. Inline editing, sortable columns, expandable notes rows, category badges.
- **Reports** — View total hours and flight counts per pilot (with per-category breakdown) and per aircraft. CSV export for both reports.
- **Dark mode** — Toggle persisted across sessions.
- **Responsive** — Works on desktop and tablet.

## Prerequisites

- Node.js 20+
- MySQL 8+ or MariaDB running locally

## Setup

### Local development

```bash
# 1. Install dependencies
npm install

# 2. Configure database
# Edit .env with your MySQL connection string:
#   DATABASE_URL="mysql://user:password@localhost:3306/planetracker"

# Ports are configurable in .env:
#   SERVER_PORT=8080   (Express backend)
#   CLIENT_PORT=5173   (Vite dev frontend)

# 3. Create the database
mysql -u root -e "CREATE DATABASE IF NOT EXISTS planetracker"

# 4. Run Prisma migrations
npx prisma migrate dev --name init

# 5. Generate Prisma client
npx prisma generate

# 6. Start dev servers
npm run dev
```

Open http://localhost:5173 in your browser.

### Docker

```bash
# Start both the app and a MariaDB database
docker compose up -d

# Run migrations on the new database
docker compose exec app npx prisma migrate deploy

# Open http://localhost:8080
```

## Scripts

| Command              | Description                                 |
| -------------------- | ------------------------------------------- |
| `npm run dev`        | Start both backend and frontend dev servers |
| `npm run dev:server` | Start Express backend only                  |
| `npm run dev:client` | Start Vite frontend only                    |
| `npm run build`      | Build frontend + compile backend            |
| `npm start`          | Run compiled production build               |
| `npm run lint`       | Format code with Prettier                   |
| `npm run db:migrate` | Run Prisma migrations                       |
| `npm run db:studio`  | Open Prisma Studio (GUI database browser)   |
| `npm run db:seed`    | Seed the database with sample data          |

## API

All API endpoints return JSON.

| Method   | Path                  | Description             |
| -------- | --------------------- | ----------------------- |
| `GET`    | `/api/pilots`         | List all pilots         |
| `POST`   | `/api/pilots`         | Create a pilot          |
| `PUT`    | `/api/pilots/:id`     | Update a pilot          |
| `DELETE` | `/api/pilots/:id`     | Delete a pilot          |
| `GET`    | `/api/planes`         | List all aircraft       |
| `POST`   | `/api/planes`         | Create an aircraft      |
| `PUT`    | `/api/planes/:id`     | Update an aircraft      |
| `DELETE` | `/api/planes/:id`     | Delete an aircraft      |
| `GET`    | `/api/logs`           | List all flight logs    |
| `POST`   | `/api/logs`           | Create a flight log     |
| `PUT`    | `/api/logs/:id`       | Update a flight log     |
| `DELETE` | `/api/logs/:id`       | Delete a flight log     |
| `GET`    | `/api/reports/pilots` | Pilot summary report    |
| `GET`    | `/api/reports/planes` | Aircraft summary report |

## Domain Model

- **Pilot** — Has a unique name. Can have many flight logs.
- **Aircraft / Plane** — Has a unique name, optional 6-char hex transponder code, and transponder type (Mode‑S / ADS‑B). Can have many flight logs.
- **Flight Log** — Records which pilot flew which aircraft, with start/end timestamps, flight category (Instructed, Dual Instruction, Solo, Cross-Country, Simulated Instrument, Night), and optional debrief notes. Duration is derived (end − start).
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
