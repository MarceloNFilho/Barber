# Architecture

One Next.js application, organised by product area, with business rules separated from screens and database (ADR 0001).

## Target layout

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

- `domain/` imports only `lib/`.
- `components/ui` and `lib` never import from `features`.
- An area imports another only through its `index.ts`. `bookings` may use `barbershops`, not the opposite.
- Client code never imports from a `server/` folder, except types.

Lint enforces these limits from stage 4 on.

## Data flow

| Need                    | Path                                                      |
| ----------------------- | --------------------------------------------------------- |
| Shop list and shop page | Server Component → query → cache by tag                   |
| The client's bookings   | Server Component → session → query, no cache              |
| Free times              | Browser → `GET /api/availability` → busy times → `domain` |
| Book or cancel          | Form → Server Action → service → transaction              |

Free times are calculated by one function in `bookings/domain`, used by both the screen and the server check.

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
