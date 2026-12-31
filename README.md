# Lozzato BarberShop

Booking site for barbershops: find a shop, choose a service and a time, and manage your bookings.

Next.js · React · TypeScript · Tailwind CSS · Prisma · PostgreSQL · Better Auth

## Run locally

Requires Node.js 24 and a PostgreSQL database.

```bash
npm install
npx prisma migrate deploy
npm run dev
```

Create `.env.local` with `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `BETTER_AUTH_SECRET` (`openssl rand -base64 32`). Prisma commands read `.env` or the shell, not `.env.local`. Use a development database, never the production one.

## Tests

```bash
npm run check
npm test
npm run test:db
npm run test:integration
npm run test:e2e
```

The last two need Docker, and the browser test uses the installed Google Chrome. Stop the database with `docker compose down`.

## Documentation

Start with [`docs/STATUS.md`](docs/STATUS.md). Rules, architecture, design system and decisions are in [`docs/`](docs).
