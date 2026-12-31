# 0004. Better Auth for sign-in

- Status: Accepted
- Date: 2026-12-31

## Context

NextAuth 4 is the previous generation and hides the user id from the types.

## Decision

Use Better Auth with Google only and database sessions. Keep existing users and their bookings.

## Consequences

Everyone signs in once more. The Google return address changes, so it is registered before publishing.
