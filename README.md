# Lozzato BarberShop

Booking site for barbershops: find a shop, choose a service and a time, and manage your bookings.

Next.js · React · TypeScript · Tailwind CSS · Prisma · PostgreSQL · NextAuth

## Run locally

Requires Node.js 24 and a PostgreSQL database.

```bash
npm install
npx prisma migrate deploy
npm run dev
```

Create `.env.local` with `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_AUTH_SECRET` and `NEXTAUTH_URL`. Prisma commands read `.env` or the shell, not `.env.local`. Use a development database, never the production one.

## Documentation

Start with [`docs/STATUS.md`](docs/STATUS.md). Rules, architecture, design system and decisions are in [`docs/`](docs).
