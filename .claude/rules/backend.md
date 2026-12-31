---
paths:
  - "app/_actions/**"
  - "app/_data/**"
  - "app/_lib/**"
  - "app/api/**"
  - "src/app/api/**"
  - "src/server/**"
  - "src/features/**/server/**"
  - "src/features/**/domain/**"
---

# Server

## Layers

`page / action / route` → `features/<area>/server` → `server/db`. Pure rules in `features/<area>/domain` import neither Prisma, React nor Next.

- **Server Action**: only to change data. Session, then Zod, then the service. No rule inside.
- **Route handler (GET)**: data the browser loads after the page opens, such as free times.
- **Query**: reads for a page. Returns a view type, not the Prisma row.
- **Service**: business rule plus transaction. Receives the user id and validated input.
- Files in `server/` start with `import "server-only"`.

## Results

- Expected failures (slot taken, time in the past) return `{ ok: false, code }`; the interface turns the code into text.
- Unexpected failures throw and are logged without personal data.

## Speed

- Count round trips to the database, not only queries. Independent reads run in `Promise.all`.
- Read the session once per request (`cache()`).
- Shops and services are cached by tag and invalidated when they change. Availability and bookings are never cached.
- Always `select` the fields used.

## Security

- Actions and routes are public addresses: check session and ownership in each one.
- Limit the size of every text and the range of every date received.
