# Architecture

One Next.js application, organised by product area, with business rules separated from screens and database (ADR 0001).

## Layout

```
src/
  app/                      routes only: read, compose, metadata, loading, error
    api/                    GET routes and authentication
  features/
    barbershops/            find and view shops
    bookings/               choose a time, book, cancel, history
    account/                sign-in and user menu
      components/           screens of the area
      hooks/                client behaviour
      domain/               pure rules and types
      server/               queries, services
      actions.ts            changes started by the interface
      index.ts              what other areas may import
  components/
    ui/                     visual base, without knowledge of the product
    layout/                 header, footer, menu, logo
  server/                   database client, session, configuration
  lib/                      pure helpers used by more than one area
prisma/                     schema, migrations, seed
tests/                      integration and end to end
```

Unit tests stay next to the file they test.

## Dependencies

```
app  →  features  →  components/ui, server, lib
```

- `domain/` is plain TypeScript: no React, Next, Prisma or other layer.
- `components/ui` and `lib` never import from `features`.
- An area imports another only through its `index.ts`, and server code through the other area's `server/`. `bookings` may use `barbershops` and `account`, never the opposite. That is why the shop list, which shows free times, lives in `bookings`.
- `components/layout` may use the areas, and only `app` uses the layout.
- `app` reaches an area through its `index.ts` or its `server/` queries.
- Client code never imports from a `server/` folder, except types.

`eslint.config.mjs` enforces these limits, and `server-only` stops the build if server code reaches the browser.

## Data flow

| Need                    | Path                                                         |
| ----------------------- | ------------------------------------------------------------ |
| Shop list and shop page | Server Component → query → catalog in cache for 5 minutes    |
| The client's bookings   | Server Component → session → query, no cache                 |
| Free times              | Browser → `GET /api/availability` → free times from `domain` |
| Book or cancel          | Form → Server Action → service                               |

The browser receives free times already calculated, never the busy ones. The same `domain` functions decide what is offered and what is accepted.

| Address                                            | Answer                                                      |
| -------------------------------------------------- | ----------------------------------------------------------- |
| `GET /api/availability`                            | Next open day and the free times of every shop              |
| `GET /api/availability/[serviceId]?day=2027-01-15` | Free times of one service; without `day`, the next open day |

## Infrastructure

- Vercel functions in `gru1` and Neon in `sa-east-1`, both in São Paulo (ADR 0007).
- Separate databases for production, development and tests.
- Every pull request gets a preview. `master` is production.

## Speed budget

| Measure                                | Goal                                        |
| -------------------------------------- | ------------------------------------------- |
| Database round trips in a row per page | At most 2                                   |
| Server answer, warm                    | Under 300 ms                                |
| JavaScript on first load               | No more than today: 193 kB on the home page |

Starting point, measured from Brazil on 2026-12-31 on the version online then: 0.9 s for the first byte when warm and 3.3 s on the first visit, with functions in Virginia.
