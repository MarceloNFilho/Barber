# Design patterns

A pattern enters when a real need asks for it. **Now**: use it. **Planned**: wait for the trigger, then write an ADR.

## Now

| Pattern                     | Where                                | Why                                            | When not to                      |
| --------------------------- | ------------------------------------ | ---------------------------------------------- | -------------------------------- |
| Feature folders             | `src/features/<area>`                | What changes together stays together           | Visual base shared by all        |
| Pure domain functions       | `bookings/domain`                    | Rules tested without a database                | Code that only passes data along |
| Service                     | `bookings/server`                    | One owner for each change                      | Simple reads                     |
| Query returning a view type | `*/server/queries.ts`                | The screen does not depend on the table        | —                                |
| Validation at the edge      | Zod in actions and routes            | Inside, the data is already trusted            | Between internal functions       |
| Typed result                | `{ ok, code }` for expected failures | The interface knows every case                 | Bugs and outages: throw          |
| Constraint as last defence  | Slot uniqueness                      | Two simultaneous requests cannot both win      | —                                |
| URL as state                | Filters                              | Back button, sharing and no extra store        | Temporary interface state        |
| Provider                    | `BookingProvider`                    | One booking window opened from anywhere        | State used by one screen         |
| Compound components         | `Sheet`, `Dialog`                    | Flexible structure with built-in accessibility | Fixed structure: use props       |
| Variants by table (`cva`)   | `Button`, `Badge`                    | Closed set of looks                            | One-off style                    |

## Planned

| Pattern                       | Trigger                                                        |
| ----------------------------- | -------------------------------------------------------------- |
| State machine for bookings    | A booking gains status: confirmed, attended, missed, cancelled |
| Adapter for external services | First message or payment provider                              |
| Outbox                        | A reminder or payment must never be lost after a booking       |
| Role-based permissions        | The shop panel exists                                          |
| Strategy                      | Second commission or cancellation policy                       |

## Details worth knowing

| Where                          | Detail                                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `bookings/server/service.ts`   | `skipDuplicates` lets the database constraint refuse the overlap in one statement; no row written means the slot was taken |
| `availability-preload`         | The browser asks for the free times together with the page, and the screen reuses that answer                              |
| `lib/shop-time.ts`             | Days travel as `2027-01-15` and become a date only with a time in São Paulo; the calendar uses device dates only to draw   |
| `use-service-free-times`       | The answer keeps the key of its request; an answer for a day the client already left is never shown                        |
| `booking-provider`             | Focus returns to the element that opened the window, or to the one with the same `id` when the list was drawn again        |
| `booking-window`               | Exists only with a session, so the choice made before signing in is read once and then forgotten                           |
| `booking-item`                 | "Reservar de novo" opens the next window only after the first one closes, so the two never compete for the focus           |
| `tests/support/server-only.ts` | Empty stand-in: outside Next.js the real package always throws                                                             |

## Not used

- **Repository over Prisma:** one database and one ORM. Queries already isolate the access.
- **Global store and TanStack Query:** few screens, with data read on the server (ADR 0005).
- **Separate backend:** see ADR 0001.
