# Status

**Updated:** 2026-12-31
**Now:** stage 6 in review. Next: stage 7.

## Restructuring

| Stage | What                                                                                                                      | State     |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | --------- |
| 0     | Redesign and functions in São Paulo ([pull request 1](https://github.com/MarceloNFilho/Barber/pull/1))                    | Done      |
| 1     | Rules, architecture, patterns, design system and decisions                                                                | Done      |
| 2     | Tests of what already works, running on GitHub                                                                            | Done      |
| 3     | Versions: Next.js, React, Tailwind, Prisma, Zod, TypeScript, ESLint                                                       | Done      |
| 4     | `src/` by area, strict types, unused code and images removed                                                              | Done      |
| 5     | Data and speed: cache, fewer round trips, shop time zone, professionals, duration, status, indexes and overlap constraint | Done      |
| 6     | Better Auth with the current Google accounts                                                                              | In review |
| 7     | Final review of screens, accessibility and speed against the starting point                                               | To do     |

## Waiting for the owner

- The order in `docs/ROADMAP.md`.
- ADR 0013, proposed in stage 5.
- The pooled Neon address in `DATABASE_URL` on Vercel.
- Before merging stage 6: `BETTER_AUTH_SECRET` on Vercel and approval to apply the migration `better_auth` to the real database. The Google return address does not change.
- Content: real "Sobre nós" text, phones and larger photos.

## Known differences from the documents

- The `legacy*` columns, `verificationtokens` and `NEXT_AUTH_SECRET` serve only the version before stage 6. Remove them in stage 7.
- The trigger `fill_booking_schedule` completes bookings written by the version before stage 5. Remove it in stage 7.
- There is no separate development database, by the owner's choice while the site is in tests. Automated tests still use the throwaway one.
- `react-day-picker` 8 and `date-fns` 3 stay: they support React 19, and changing them brings nothing to the client today.
- `pg` warns that `sslmode=require` will change meaning in its next major version. Use `sslmode=verify-full` when the pooled address is set.
