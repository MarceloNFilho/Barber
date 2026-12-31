# 0001. One Next.js application, organised by feature

- Status: Accepted
- Date: 2026-12-31

## Context

The site has few screens and one developer. A separate backend would add hosting, a contract to maintain and one more network trip.

## Decision

Keep one Next.js application. Organise by product area in `src/features`, with pure rules, server code and screens apart. Lint enforces the limits.

## Consequences

Simple to run and publish. If a mobile app or another client appears, the services can be exposed as an API without rewriting the rules.
