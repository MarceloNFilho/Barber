"use server"

import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"
import { db } from "../_lib/prisma"

export async function deleteBooking(bookingId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    throw new Error("Usuário não autenticado.")
  }

  const { count } = await db.booking.deleteMany({
    where: {
      id: String(bookingId),
      userId: (session.user as any).id,
    },
  })
  if (count === 0) {
    throw new Error("Agendamento não encontrado.")
  }

  revalidatePath("/bookings")
}
