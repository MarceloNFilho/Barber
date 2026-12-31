# 0010. No comments in code, plain commits

- Status: Accepted
- Date: 2026-12-31

## Context

Same convention as PharmaCare and RoleScout.

## Decision

No comments: names explain what, ADRs explain why. The only exception is an unavoidable lint directive. Conventional Commits, without `Co-Authored-By`.

## Consequences

Existing comments are removed in stage 4, after moving to documents any reason worth keeping.
