export interface CalendarEvent {
  id: string
  service: { name: string }
  barbershop: { name: string; address: string }
  date: Date
  endsAt: Date
}

const toIcsDate = (date: Date) =>
  date.toISOString().replace(/[-:]|\.\d{3}/g, "")
const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&")

export function buildCalendarFile({
  id,
  service,
  barbershop,
  date,
  endsAt,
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
    `DTEND:${toIcsDate(endsAt)}`,
    `SUMMARY:${escapeText(`${service.name} na ${barbershop.name}`)}`,
    `LOCATION:${escapeText(barbershop.address)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}
