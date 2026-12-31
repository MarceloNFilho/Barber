import "server-only"

import { findCatalogService } from "@/features/barbershops/server/catalog"
import { db } from "@/server/db"
import { getDayTimes, toEndDate, toStartDate } from "../domain/time-slots"
import type { CancelBookingResult, CreateBookingResult } from "../domain/types"

interface CreateBookingInput {
  userId: string
  serviceId: string
  day: string
  time: string
}

export async function createBooking({
  userId,
  serviceId,
  day,
  time,
}: CreateBookingInput): Promise<CreateBookingResult> {
  const service = await findCatalogService(serviceId)
  if (!service) return { ok: false, code: "service-not-found" }

  const { schedule, durationInMinutes } = service
  const dayTimes = getDayTimes({
    day,
    openingHours: schedule.openingHours,
    durationInMinutes,
  })
  if (!dayTimes.includes(time)) return { ok: false, code: "invalid-slot" }

  const startsAt = toStartDate(day, time)
  if (startsAt <= new Date()) return { ok: false, code: "past-slot" }
  const endsAt = toEndDate(startsAt, durationInMinutes)

  for (const professionalId of schedule.professionalIds) {
    const { count } = await db.booking.createMany({
      data: { userId, serviceId, professionalId, startsAt, endsAt },
      skipDuplicates: true,
    })
    if (count > 0) return { ok: true, startsAt, endsAt }
  }
  return { ok: false, code: "slot-taken" }
}

export async function cancelBooking(
  userId: string,
  bookingId: string,
): Promise<CancelBookingResult> {
  const ownBooking = { id: bookingId, userId, status: "CONFIRMED" as const }
  const { count } = await db.booking.updateMany({
    where: { ...ownBooking, startsAt: { gt: new Date() } },
    data: { status: "CANCELLED" },
  })
  if (count > 0) return { ok: true }

  const startedBooking = await db.booking.findFirst({
    where: ownBooking,
    select: { id: true },
  })
  return { ok: false, code: startedBooking ? "too-late" : "not-found" }
}
