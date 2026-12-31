"use server"

import { db } from "../_lib/prisma"

const MAX_RANGE_IN_MS = 25 * 60 * 60 * 1000 // um dia, com folga de horário de verão

interface GetDayAvailabilityParams {
  from: Date
  to: Date
}

// Horários ocupados de cada barbearia no período. Assim como getBookings, é
// pública e não devolve IDs de reserva nem clientes.
export async function getDayAvailability({
  from,
  to,
}: GetDayAvailabilityParams): Promise<Record<string, Date[]>> {
  const start = new Date(from)
  const end = new Date(to)
  const range = end.getTime() - start.getTime()
  if (!(range > 0 && range <= MAX_RANGE_IN_MS)) {
    throw new Error("Período inválido.")
  }

  const bookings = await db.booking.findMany({
    where: { date: { gte: start, lte: end } },
    select: { date: true, service: { select: { barbershopId: true } } },
  })

  const bookedByBarbershop: Record<string, Date[]> = {}
  for (const { date, service } of bookings) {
    const dates = (bookedByBarbershop[service.barbershopId] ??= [])
    dates.push(date)
  }
  return bookedByBarbershop
}
