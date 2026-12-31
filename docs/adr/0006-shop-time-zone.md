# 0006. Shop time is America/Sao_Paulo

- Status: Accepted
- Date: 2026-12-31

## Context

Slots were built in the device time zone: a client in Manaus choosing 14:00 booked 15:00 in São Paulo.

## Decision

Every slot is calculated and shown in `America/Sao_Paulo`. Storage stays in UTC.

## Consequences

The same time for everyone. A shop in another time zone will need its own field.
