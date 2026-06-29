# LogBook

Flight-logging system for small flying schools. Manage pilots, aircraft, owners, and flight hours.

**Stack:** TypeScript, Node.js, Express, React, Vite, Tailwind CSS, MySQL, Prisma, Zod.

## Quick start

```bash
npm install
# Edit .env → DATABASE_URL="mysql://user:password@localhost:3306/planetracker"
mysql -u root -e "CREATE DATABASE IF NOT EXISTS planetracker"
npx prisma db push && npx prisma generate
npm run dev
```

Open http://localhost:5173.

### Docker

```bash
# 1. Create environment file with database credentials
cat > docker.env << 'EOF'
DATABASE_URL=mysql://root:root@db:3306/planetracker
MYSQL_ROOT_PASSWORD=root
MYSQL_DATABASE=planetracker
EOF

# 2. Start all services
docker compose up -d

# 3. Run database migrations
docker compose exec app npx prisma migrate deploy

# Open http://localhost:8080
```

> `docker.env` is gitignored. The credentials above are the defaults — change the passwords before deploying publicly.

## Scripts

| Command            | Description                    |
| ------------------ | ------------------------------ |
| `npm run dev`      | Start backend + frontend       |
| `npm run build`    | Build for production           |
| `npm start`        | Run production build           |
| `npm run db:push`  | Apply Prisma schema to DB      |
| `npm run db:studio`| Prisma Studio GUI              |

## API

All endpoints under `/api/` return JSON. Routes: `pilots`, `owners`, `planes`, `logs` (CRUD) and `reports/pilots`, `reports/planes`.

## Structure

```
src/
├── server/       # Express (routes, repos, validation, middleware)
├── client/       # React pages & hooks
├── shared/       # TypeScript types
└── server.ts     # Entry point
prisma/
├── schema.prisma
└── migrations/
```
