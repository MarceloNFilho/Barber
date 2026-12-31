# 0004. Better Auth for sign-in

- Status: Accepted
- Date: 2026-12-31

## Context

NextAuth 4 is the previous generation and hides the user id from the types.

## Decision

Use Better Auth with Google only and database sessions. Keep existing users and their bookings.

## Consequences

Everyone signs in once more. The Google return address stays the same (`/api/auth/callback/google`). `BETTER_AUTH_SECRET` is set on Vercel before publishing. The session is also kept in a signed cookie for five minutes, so a session ended on another device can last that long.
