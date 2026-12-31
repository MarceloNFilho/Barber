import "server-only"

import { db } from "@/server/db"
import { isSlotStart } from "../domain/time-slots"
import type { CancelBookingResult, CreateBookingResult } from "../domain/types"

interface CreateBookingInput {
  userId: string
  serviceId: string
  date: Date
}

export async function createBooking({
  userId,
  serviceId,
  date,
}: CreateBookingInput): Promise<CreateBookingResult> {
  if (!isSlotStart(date)) return { ok: false, code: "invalid-slot" }
  if (date <= new Date()) return { ok: false, code: "past-slot" }

  const service = await db.barbershopService.findUnique({
    where: { id: serviceId },
    select: { barbershopId: true },
  })
  if (!service) return { ok: false, code: "service-not-found" }
  const { barbershopId } = service

  return db.$transaction(async (tx): Promise<CreateBookingResult> => {
    await tx.$queryRaw`SELECT id FROM "Barbershop" WHERE id = ${barbershopId} FOR UPDATE`

    const existingBooking = await tx.booking.findFirst({
      where: { date, service: { barbershopId } },
      select: { id: true },
    })
    if (existingBooking) return { ok: false, code: "slot-taken" }

    await tx.booking.create({ data: { serviceId, date, userId } })
    return { ok: true }
  })
}

export async function cancelBooking(
  userId: string,
  bookingId: string,
): Promise<CancelBookingResult> {
  const { count } = await db.booking.deleteMany({
    where: { id: bookingId, userId },
  })
  return count > 0 ? { ok: true } : { ok: false, code: "not-found" }
}
