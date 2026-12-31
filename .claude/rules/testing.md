---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "tests/**"
  - "vitest.config.*"
  - "playwright.config.*"
---

# Tests

| Layer       | What                                                 | Tool                           |
| ----------- | ---------------------------------------------------- | ------------------------------ |
| Unit        | Pure rules: free times, time zone, price, filters    | Vitest, no database            |
| Integration | Booking, cancelling, ownership, simultaneous booking | Vitest, throwaway Postgres     |
| End to end  | Main path only: filter, choose, book, cancel         | Playwright, throwaway Postgres |

- Prefer the lowest layer that proves the rule.
- The name states the behaviour and the rule: `it("rejects a slot already taken (BR-04)")`.
- Fix the clock. A test must pass at 23:59 on 31 December and in any device time zone.
- A test database address that is not local must stop the run.
- No real Google sign-in in tests: create the session in the test database.
- Never say tests pass without running them.
