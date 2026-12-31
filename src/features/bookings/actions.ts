"use server"

import { getCurrentUser } from "@/server/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import type { CancelBookingResult, CreateBookingResult } from "./domain/types"
import * as availability from "./server/availability"
import * as service from "./server/service"

const MAX_RANGE_IN_MS = 25 * 60 * 60 * 1000

const idSchema = z.string().min(1).max(64)
const bookingSchema = z.object({ serviceId: idSchema, date: z.date() })
const shopDaySchema = z.object({ barbershopId: idSchema, day: z.date() })
const periodSchema = z
  .object({ from: z.date(), to: z.date() })
  .refine(({ from, to }) => {
    const range = to.getTime() - from.getTime()
    return range > 0 && range <= MAX_RANGE_IN_MS
  }, "Invalid period")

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
  if (result.ok) {
    revalidatePath("/barbershops/[id]", "page")
    revalidatePath("/bookings")
  }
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

export async function getShopBusyDates(input: z.input<typeof shopDaySchema>) {
  const { barbershopId, day } = shopDaySchema.parse(input)
  return availability.listShopBusyDates(barbershopId, day)
}

export async function getBusyDatesByShop(input: z.input<typeof periodSchema>) {
  const { from, to } = periodSchema.parse(input)
  return availability.listBusyDatesByShop(from, to)
}
