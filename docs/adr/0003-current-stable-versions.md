# 0003. Move to current stable versions

- Status: Accepted
- Date: 2026-12-31

## Context

The main libraries are several versions behind, and their documentation no longer matches.

## Decision

Move to Next.js 16, React 19, Tailwind 4 and Zod 4. Use Prisma 7, not 8: it is closer to the current queries, while 8 would mean rewriting them. Use the newest TypeScript that the lint tools support. One stage only for this, protected by tests and without visual change.

## Consequences

Supported versions and current documentation. A move to Prisma 8 can be decided later.

TypeScript stays on 6.0 because the lint tools do not support 7 yet. ESLint stays on 9.
