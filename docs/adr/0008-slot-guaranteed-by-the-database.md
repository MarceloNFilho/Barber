# 0008. The database guarantees the slot

- Status: Accepted
- Date: 2026-12-31

## Context

The code locks the shop before booking, but nothing in the database prevents a duplicate written by another path.

## Decision

Add a constraint that makes the duplicate impossible, plus indexes for the frequent searches. The service turns the violation into "slot taken". Check existing data first and apply to the real database only with the owner's approval.

## Consequences

Safe under simultaneous requests. The exact form depends on ADR 0012.
