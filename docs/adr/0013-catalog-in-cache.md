# 0013. The whole catalog in one cache entry

- Status: Proposed
- Date: 2026-12-31

## Context

ADR 0005 caches shops and services by tag. They rarely change, but every page and every search read them again.

## Decision

One cached read, `getCatalog`, holds every shop. Lists, search, the shop page and the booking rules take what they need from it. It is renewed every 5 minutes, or at once through the tag `barbershops`. It uses `unstable_cache`, whose entries persist between deployments and do not require Cache Components. Bookings and free times are never cached.

## Consequences

Public pages need no database while the entry is fresh. A change made directly in the database takes about 5 minutes to appear; the future panel must call the tag. Change the key when the shape of the entry changes. Reconsider with hundreds of shops.
