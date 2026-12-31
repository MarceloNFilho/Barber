# 0005. Read on the server, without a query library

- Status: Accepted
- Date: 2026-12-31

## Context

Slow pages came from many round trips to the database, not from the browser. Server Actions were being used to read, and they run one at a time.

## Decision

Pages read on the server. Shops and services are cached by tag. Free times come from a GET route. Server Actions only change data. No TanStack Query.

## Consequences

Less JavaScript and fewer trips. Reconsider if the shop panel needs live updates.
