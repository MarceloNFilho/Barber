"use server"

import { endOfDay, startOfDay } from "date-fns"
import { db } from "../_lib/prisma"

interface GetBookingProps {
  serviceId: string
  date: Date
}

// Esta action é pública: devolve só os horários ocupados, sem IDs nem clientes.
export async function getBookings({ date, serviceId }: GetBookingProps) {
  return await db.booking.findMany({
    where: {
      date: {
        lte: endOfDay(date),
        gte: startOfDay(date),
      },
      service: {
        barbershop: {
          services: {
            some: { id: String(serviceId) },
          },
        },
      },
    },
    select: {
      date: true,
    },
  })
}
