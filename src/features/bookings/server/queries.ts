import "server-only"

import type { Prisma } from "@/generated/prisma/client"
import { db } from "@/server/db"
import { getCurrentUser } from "@/server/session"
import type { Booking } from "../domain/types"

const bookingSelect = {
  id: true,
  startsAt: true,
  endsAt: true,
  service: {
    select: {
      id: true,
      name: true,
      price: true,
      barbershop: {
        select: { id: true, name: true, address: true, phones: true },
      },
    },
  },
} satisfies Prisma.BookingSelect

type BookingRow = Prisma.BookingGetPayload<{ select: typeof bookingSelect }>

function toBooking({ id, startsAt, endsAt, service }: BookingRow): Booking {
  const { barbershop, price, ...rest } = service
  return {
    id,
    date: startsAt,
    endsAt,
    service: { ...rest, price: price.toNumber() },
    barbershop,
  }
}

async function listCurrentUserBookings(
  startsAt: Prisma.DateTimeFilter,
  order: Prisma.SortOrder,
) {
  const user = await getCurrentUser()
  if (!user) return []

  const bookings = await db.booking.findMany({
    where: { userId: user.id, status: "CONFIRMED", startsAt },
    select: bookingSelect,
    orderBy: { startsAt: order },
  })
  return bookings.map(toBooking)
}

export const listConfirmedBookings = () =>
  listCurrentUserBookings({ gt: new Date() }, "asc")

export const listConcludedBookings = () =>
  listCurrentUserBookings({ lte: new Date() }, "desc")
