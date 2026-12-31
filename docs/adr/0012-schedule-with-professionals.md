# 0012. Schedule with professionals, duration and status

- Status: Proposed
- Date: 2026-12-31

## Context

Every system studied has a team and a shop side; ours has one chair per shop and fixed slots. Creating the constraint of ADR 0008 for one chair would mean redoing it, and migrating the bookings twice.

## Decision

In stage 5, prepare the model: professional, service duration, opening hours per shop, and booking with professional, start, end and status. No overlap per professional, guaranteed by an exclusion constraint. Each current shop starts with one professional and 30 minutes per service, so the client sees no change. The panel and the choice of professional come later, in `docs/ROADMAP.md`.

## Consequences

One migration instead of two, and history of cancellations. Stage 5 becomes larger. If refused, ADR 0008 uses one booking per shop and slot.
