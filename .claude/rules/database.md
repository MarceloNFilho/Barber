---
paths:
  - "prisma/**"
  - "prisma.config.ts"
  - "src/server/*prisma*.ts"
  - "src/server/db.ts"
---

# Database

- Uniqueness and overlap are guaranteed by a constraint, not only by a check in code.
- Every query inside a transaction uses the transaction client. No network calls inside it.
- Index every foreign key and every frequent `where` or `orderBy`.
- Dates are stored in UTC and converted at the edges with the shop time zone.
- Money is `Decimal` in the database and never a floating sum in code.
- Schema change: migration file, tested on a throwaway Postgres with data, reviewed by the owner, then applied. Never `db push` or `migrate reset` on the real database.
- A migration must work with the version of the site that is still online: add first, remove in a later release.
- The seed is only for local and test databases.
