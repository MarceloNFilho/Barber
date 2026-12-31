import { getServiceAvailability } from "@/features/bookings/server/availability"
import { isDay } from "@/lib/shop-time"
import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

const daySchema = z.string().max(10).refine(isDay).optional()

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ serviceId: string }> },
) {
  const day = daySchema.safeParse(
    request.nextUrl.searchParams.get("day") ?? undefined,
  )
  if (!day.success) {
    return NextResponse.json({ code: "invalid-day" }, { status: 400 })
  }

  const { serviceId } = await params
  const availability = await getServiceAvailability(serviceId, day.data)
  if (!availability) {
    return NextResponse.json({ code: "service-not-found" }, { status: 404 })
  }
  return NextResponse.json(availability, {
    headers: { "Cache-Control": "no-store" },
  })
}
