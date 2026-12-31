# Domain

Rules in force. IDs are stable: cite them in tests and commits, and never reuse one.

## Terms

| English       | Interface            | Meaning                                               |
| ------------- | -------------------- | ----------------------------------------------------- |
| Barbershop    | Barbearia            | A shop with address, phones and services              |
| Service       | Serviço              | What a shop sells, with its own price                 |
| Slot          | Horário              | A 30-minute start time                                |
| Booking       | Reserva, Agendamento | A client, a service and a slot                        |
| Confirmed     | Confirmado           | Booking whose time has not arrived                    |
| Concluded     | Finalizado           | Booking whose time has passed                         |
| Next open day | Hoje / amanhã        | Today while there are times left, tomorrow after that |

## Rules

| ID    | Rule                                                                   | Enforced on the server today |
| ----- | ---------------------------------------------------------------------- | ---------------------------- |
| BR-01 | Slots start every 30 minutes, from 08:00 to 18:00 inclusive, every day | Only the 30-minute step      |
| BR-02 | Times are in `America/Sao_Paulo`, not in the device time zone          | No                           |
| BR-03 | A booking is always in the future                                      | Yes                          |
| BR-04 | A shop takes one client per slot                                       | In code; no constraint yet   |
| BR-05 | Only a signed-in client books                                          | Yes                          |
| BR-06 | A client sees and cancels only their own bookings                      | Yes                          |
| BR-07 | A booking can be cancelled free of charge until its time               | Only the interface limits it |
| BR-08 | Availability is public, but shows only busy times                      | Yes                          |
| BR-09 | The choice made before signing in is kept for 15 minutes               | Browser only                 |
| BR-10 | The price shown is the service price; payment is made at the shop      | Not applicable               |

Rows marked "No" or partial are closed in stage 5 (`docs/STATUS.md`).

## Limits of the current model

- One chair per shop: there is no professional.
- Every service takes one slot, even when it should take longer.
- Opening hours are the same for every shop.
- Cancelling deletes the booking, so there is no history of cancellations.
- The shop has no screen and receives no notice of a new booking.

ADR 0012 decides how these limits are removed.
