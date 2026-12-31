# Status

**Updated:** 2026-12-31
**Now:** stage 3 in review. Next: stage 4.

## Restructuring

| Stage | What                                                                                                                      | State     |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | --------- |
| 0     | Redesign and functions in São Paulo ([pull request 1](https://github.com/MarceloNFilho/Barber/pull/1))                    | Done      |
| 1     | Rules, architecture, patterns, design system and decisions                                                                | Done      |
| 2     | Tests of what already works, running on GitHub                                                                            | Done      |
| 3     | Versions: Next.js, React, Tailwind, Prisma, Zod, TypeScript, ESLint                                                       | In review |
| 4     | `src/` by area, strict types, unused code and images removed                                                              | To do     |
| 5     | Data and speed: cache, fewer round trips, shop time zone, professionals, duration, status, indexes and overlap constraint | To do     |
| 6     | Better Auth with the current Google accounts                                                                              | To do     |
| 7     | Final review of screens, accessibility and speed against the starting point                                               | To do     |

## Waiting for the owner

- The order in `docs/ROADMAP.md`.
- Before stage 5: access to Neon for a development database.
- Before stage 6: Google return address and a new secret on Vercel.
- Content: real "Sobre nós" text, phones and larger photos.

## Known differences from the documents

- The code is still in `app/`, without the target layers.
- Comments, `any` and `JSON.parse(JSON.stringify())` remain until stage 4.
- Rules marked as partial in `docs/DOMAIN.md` remain until stage 5.
- `react-hooks/refs` and `react-hooks/set-state-in-effect` are warnings until the components are split in stage 4.
- `react-day-picker` 8 and `date-fns` 3 stay: they support React 19, and the calendar can be rewritten in stage 4 if needed.
- `pg` warns that `sslmode=require` will change meaning in its next major version. Use `sslmode=verify-full` when the pooled address is set in stage 5.
