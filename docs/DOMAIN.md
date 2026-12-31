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

| ID    | Rule                                                                                                                           | Enforced on the server today    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------- |
| BR-01 | Slots start every 30 minutes inside the opening hours of the shop. Today every shop opens daily and starts from 08:00 to 18:00 | Yes                             |
| BR-02 | Times are in `America/Sao_Paulo`, not in the device time zone                                                                  | Yes                             |
| BR-03 | A booking is always in the future                                                                                              | Yes                             |
| BR-04 | A professional takes one client at a time, for the whole duration of the service. Today each shop has one professional         | Yes, with a database constraint |
| BR-05 | Only a signed-in client books                                                                                                  | Yes                             |
| BR-06 | A client sees and cancels only their own bookings                                                                              | Yes                             |
| BR-07 | A booking can be cancelled free of charge until its time                                                                       | Yes                             |
| BR-08 | Availability is public, but shows only free times                                                                              | Yes                             |
| BR-09 | The choice made before signing in is kept for 15 minutes                                                                       | Browser only                    |
| BR-10 | The price shown is the service price; payment is made at the shop                                                              | Not applicable                  |

## Limits of what exists today

- The client does not choose the professional: the first free one takes the booking.
- Professionals, duration and opening hours change only in the database; the panel comes in `docs/ROADMAP.md`.
- One opening period per weekday: no lunch break, days off or blocked times.
- The free times shown on a card use the shortest service of the shop. The booking window uses the chosen service.
- Cancelling keeps the booking with the status `CANCELLED`, but no screen shows it.
- The shop has no screen and receives no notice of a new booking.
