# 0007. Functions in São Paulo

- Status: Accepted
- Date: 2026-12-31

## Context

Functions ran in Virginia and the database is in São Paulo, so every query crossed the continent.

## Decision

Run Vercel functions in `gru1` (`vercel.json`).

## Consequences

Each round trip becomes short. If the database moves, the functions move too.
