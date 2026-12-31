import "server-only"

import { db } from "@/server/db"
import { endOfDay, startOfDay } from "date-fns"

export async function listBusyDatesByShop(from: Date, to: Date) {
  const bookings = await db.booking.findMany({
    where: { date: { gte: from, lte: to } },
    select: { date: true, service: { select: { barbershopId: true } } },
  })

  const busyByShop: Record<string, Date[]> = {}
  for (const { date, service } of bookings) {
    const dates = (busyByShop[service.barbershopId] ??= [])
    dates.push(date)
  }
  return busyByShop
}

export async function listShopBusyDates(barbershopId: string, day: Date) {
  const bookings = await db.booking.findMany({
    where: {
      date: { gte: startOfDay(day), lte: endOfDay(day) },
      service: { barbershopId },
    },
    select: { date: true },
  })
  return bookings.map(({ date }) => date)
}
