---
paths:
  - "app/**/*.tsx"
  - "app/globals.css"
  - "src/app/**/*.tsx"
  - "src/components/**"
  - "src/features/**/components/**"
  - "src/features/**/hooks/**"
---

# Frontend

Visual rules: `docs/DESIGN_SYSTEM.md` (read only the section you need).

## Components

- Server Component by default. `"use client"` goes on the smallest piece that needs state or events.
- A page reads data and composes. It holds no business rule.
- Over about 200 lines or 5 `useState`: split it or use `useReducer`.
- Props carry only what the component uses, already as plain data. No `JSON.parse(JSON.stringify())`: map the row to a view type on the server.
- Reuse `components/ui` before creating anything. No new colour, radius or font size in a component.

## State

- Filters (`service`, `title`, `hora`) live in the URL, so they survive navigation and can be shared.
- No global store. The booking window is the only shared client state (`BookingProvider`).
- No `useEffect` to derive what can be computed while rendering.
- Slow answer for a choice the client already changed must be ignored.

## Every screen has

- Loading with the same shape as the final content, empty with a next step, and error with a way to retry.
- One `h1`, headings in order, and a visible focus ring.
- Touch targets of at least 44 px and no horizontal scroll at 320 px.
- Focus back on the element that opened a window.
- `prefers-reduced-motion` respected.

## Text

- Portuguese, short, with the verb of what happens: "Confirmar reserva", not "OK".
- An error says what to do next. Never show a technical message.
