import type { Barbershop, BarbershopService } from "@/generated/prisma/client"

const SLOT_IN_MS = 30 * 60 * 1000

interface CalendarEvent {
  service: Pick<BarbershopService, "name">
  barbershop: Pick<Barbershop, "name" | "address">
  date: Date
}

const toIcsDate = (date: Date) =>
  date.toISOString().replace(/[-:]|\.\d{3}/g, "")
const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&")

export function downloadCalendarFile({
  service,
  barbershop,
  date,
}: CalendarEvent) {
  const start = toIcsDate(date)
  const file = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lozzato BarberShop//PT-BR",
    "BEGIN:VEVENT",
    `UID:${start}-${Math.random().toString(36).slice(2)}@lozzato-barbershop`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${start}`,
    `DTEND:${toIcsDate(new Date(date.getTime() + SLOT_IN_MS))}`,
    `SUMMARY:${escapeText(`${service.name} na ${barbershop.name}`)}`,
    `LOCATION:${escapeText(barbershop.address)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")

  const url = URL.createObjectURL(new Blob([file], { type: "text/calendar" }))
  const link = document.createElement("a")
  link.href = url
  link.download = "reserva-lozzato-barbershop.ics"
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
