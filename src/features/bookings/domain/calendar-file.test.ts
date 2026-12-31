import { expect, it } from "vitest"
import { buildCalendarFile } from "./calendar-file"

it("writes the event in UTC and escapes the text", () => {
  const file = buildCalendarFile({
    id: "service-1",
    service: { name: "Barba" },
    barbershop: { name: "Navalha", address: "Rua A, 10" },
    date: new Date("2027-01-15T14:00:00-03:00"),
    endsAt: new Date("2027-01-15T14:30:00-03:00"),
  })

  expect(file).toContain("DTSTART:20270115T170000Z\r\n")
  expect(file).toContain("DTEND:20270115T173000Z\r\n")
  expect(file).toContain("SUMMARY:Barba na Navalha\r\n")
  expect(file).toContain("LOCATION:Rua A\\, 10\r\n")
})
