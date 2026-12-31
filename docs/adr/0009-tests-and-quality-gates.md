# 0009. Tests and quality gates

- Status: Accepted
- Date: 2026-12-31

## Context

There were no tests, and the restructuring touches everything.

## Decision

Vitest for rules, Vitest with a throwaway Postgres for booking and cancelling, and a few Playwright tests for the main path. Types, lint, tests and build run on GitHub and block the merge. No coverage goal.

## Consequences

Changes can be made with confidence. The suite must stay fast.
