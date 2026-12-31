import { SLOT_IN_MS } from "./time-slots"

export interface CalendarEvent {
  id: string
  service: { name: string }
  barbershop: { name: string; address: string }
  date: Date
}

const toIcsDate = (date: Date) =>
  date.toISOString().replace(/[-:]|\.\d{3}/g, "")
const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&")

export function buildCalendarFile({
  id,
  service,
  barbershop,
  date,
}: CalendarEvent) {
  const start = toIcsDate(date)

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lozzato BarberShop//PT-BR",
    "BEGIN:VEVENT",
    `UID:${start}-${id}@lozzato-barbershop`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${start}`,
    `DTEND:${toIcsDate(new Date(date.getTime() + SLOT_IN_MS))}`,
    `SUMMARY:${escapeText(`${service.name} na ${barbershop.name}`)}`,
    `LOCATION:${escapeText(barbershop.address)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}
