"use server"

import { isDay } from "@/lib/shop-time"
import { getCurrentUser } from "@/server/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import type { CancelBookingResult, CreateBookingResult } from "./domain/types"
import * as service from "./server/service"

const idSchema = z.string().min(1).max(64)
const bookingSchema = z.object({
  serviceId: idSchema,
  day: z.string().max(10).refine(isDay),
  time: z.string().max(5),
})

async function requireUserId() {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthenticated")
  return user.id
}

export async function createBooking(
  input: z.input<typeof bookingSchema>,
): Promise<CreateBookingResult> {
  const userId = await requireUserId()
  const booking = bookingSchema.safeParse(input)
  if (!booking.success) return { ok: false, code: "invalid-slot" }

  const result = await service.createBooking({ userId, ...booking.data })
  if (result.ok) revalidatePath("/bookings")
  return result
}

export async function cancelBooking(
  input: string,
): Promise<CancelBookingResult> {
  const userId = await requireUserId()
  const result = await service.cancelBooking(userId, idSchema.parse(input))
  if (result.ok) revalidatePath("/bookings")
  return result
}
