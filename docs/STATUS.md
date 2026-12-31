# Status

**Updated:** 2026-12-31
**Now:** stages 1 and 2 in review. Next: stage 3.

## Restructuring

| Stage | What                                                                                                                      | State     |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | --------- |
| 0     | Redesign and functions in São Paulo ([pull request 1](https://github.com/MarceloNFilho/Barber/pull/1))                    | In review |
| 1     | Rules, architecture, patterns, design system and decisions                                                                | In review |
| 2     | Tests of what already works, running on GitHub                                                                            | In review |
| 3     | Versions: Next.js, React, Tailwind, Prisma                                                                                | To do     |
| 4     | `src/` by area, strict types, unused code and images removed                                                              | To do     |
| 5     | Data and speed: cache, fewer round trips, shop time zone, professionals, duration, status, indexes and overlap constraint | To do     |
| 6     | Better Auth with the current Google accounts                                                                              | To do     |
| 7     | Final review of screens, accessibility and speed against the starting point                                               | To do     |

## Waiting for the owner

- Merge of pull request 1, after testing Google sign-in and a physical phone.
- The order in `docs/ROADMAP.md`.
- Before stage 5: access to Neon for a development database.
- Before stage 6: Google return address and a new secret on Vercel.
- Content: real "Sobre nós" text, phones and larger photos.

## Known differences from the documents

- The code is still in `app/`, without the target layers.
- Comments, `any` and `JSON.parse(JSON.stringify())` remain until stage 4.
- Rules marked as partial in `docs/DOMAIN.md` remain until stage 5.
