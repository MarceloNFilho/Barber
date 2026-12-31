# Lozzato BarberShop

Booking site for barbershops: the client finds a shop, picks a service and a time, and manages their bookings. Today it only has the client side.

Talk to the owner in **Portuguese**. Code, commits and docs in **English**. Interface texts and `docs/DESIGN_SYSTEM.md` in **Portuguese** (ADR 0002).

## Where we are

Read `docs/STATUS.md` first and update it at the end of a work session. The code is being restructured in stages: the folder layout in `docs/ARCHITECTURE.md` is the **target**, and STATUS says how much of it exists.

| Document                  | Use it for                                                   |
| ------------------------- | ------------------------------------------------------------ |
| `docs/DOMAIN.md`          | Business rules with stable IDs (`BR-03`); cite them in tests |
| `docs/ARCHITECTURE.md`    | Layers, folders, data flow, where each thing goes            |
| `docs/DESIGN_PATTERNS.md` | Which pattern to use, and which ones wait for a trigger      |
| `docs/DESIGN_SYSTEM.md`   | Tokens, components and visual rules for any screen           |
| `docs/ROADMAP.md`         | Features after the restructuring, in order                   |
| `docs/MARKET_RESEARCH.md` | What other barbershop systems offer                          |
| `docs/adr/`               | Why each decision was made                                   |

Detailed rules live in `.claude/rules/` and load for the files you touch.

## Stack

Next.js 16 App Router, React 19, TypeScript 6, Tailwind 4, Radix with shadcn structure, React Hook Form, Zod 4, Prisma 7 on Neon Postgres, NextAuth 4 until stage 6, deployed on Vercel in São Paulo. Version choices: ADR 0003. New libraries need an ADR.

Do not trust memory for library APIs: check `node_modules/<package>`.

## Golden rules

1. **The server decides.** Price, availability, opening hours and ownership are checked on the server. The browser only suggests.
2. **The user id comes from the session**, never from input. Every query on a booking filters by its owner.
3. **Public endpoints never return** booking ids or client data.
4. **Never write to the real database from a local machine.** Tests that write use a throwaway Postgres. Migrations on the real database need the owner's approval each time.
5. **Shop time is `America/Sao_Paulo`**, whatever the device says (ADR 0006).
6. **No invented content:** no fake reviews, numbers, features or shops.
7. No `any`, `as any`, `@ts-ignore` or `as unknown as`. External data is `unknown` until Zod validates it.
8. No comments in the code. The reason for a decision goes to an ADR (ADR 0010).
9. No secrets or personal data in commits, logs or error messages. This repository is public.
10. Smallest change that solves the problem. No unrelated refactors.

## Working agreements

- One task, one branch, one worktree. Small pull requests, with the site working after each one.
- Conventional Commits in English, without `Co-Authored-By`.
- Commit, push and merge only when the owner asks. Merging to `master` publishes the site.
- Say plainly what was not tested.

## Definition of done

- Types, lint, tests and build pass.
- Screens checked at 320, 390, 768 and 1440 px, by keyboard, without accessibility errors.
- Business rule changed: `docs/DOMAIN.md` and its test changed too.
- `docs/STATUS.md` updated.

## Commands

| Task                             | Command                    |
| -------------------------------- | -------------------------- |
| Development                      | `npm run dev`              |
| Types and lint                   | `npm run check`            |
| Rules, no database               | `npm test`                 |
| Start the test database (Docker) | `npm run test:db`          |
| Booking and cancelling           | `npm run test:integration` |
| Main path in the browser         | `npm run test:e2e`         |
| Production build                 | `npm run build`            |

Never read or search: `generated/`, `node_modules/` (except library docs), `.next/`, `package-lock.json`, `*.tsbuildinfo`.
