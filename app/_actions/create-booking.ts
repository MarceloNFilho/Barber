"use server"

import { db } from "../_lib/prisma"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"

const SLOT_IN_MS = 30 * 60 * 1000

interface CreateBookingParams {
  serviceId: string
  date: Date
}

// Em produção o Next esconde a mensagem de erros lançados em server actions,
// por isso os motivos que o cliente precisa ver são retornados.
type CreateBookingResult = { error?: string }

export async function createBooking(
  params: CreateBookingParams,
): Promise<CreateBookingResult> {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    throw new Error("Usuário não autenticado.")
  }

  const userId = (session.user as any).id as string
  const serviceId = String(params.serviceId)
  const date = new Date(params.date)

  // Data inválida resulta em NaN, que também cai aqui.
  if (date.getTime() % SLOT_IN_MS !== 0) {
    return { error: "Horário inválido." }
  }
  if (date <= new Date()) {
    return { error: "Esse horário já passou. Escolha outro." }
  }

  const service = await db.barbershopService.findUnique({
    where: { id: serviceId },
    select: { barbershopId: true },
  })
  if (!service) {
    return { error: "Serviço não encontrado." }
  }
  const { barbershopId } = service

  const created = await db.$transaction(async (tx) => {
    // Trava a barbearia para que duas reservas simultâneas não passem juntas
    // pela verificação abaixo.
    await tx.$queryRaw`SELECT id FROM "Barbershop" WHERE id = ${barbershopId} FOR UPDATE`

    const existingBooking = await tx.booking.findFirst({
      where: { date, service: { barbershopId } },
      select: { id: true },
    })
    if (existingBooking) return false

    await tx.booking.create({ data: { serviceId, date, userId } })
    return true
  })

  if (!created) {
    return { error: "Esse horário acabou de ser reservado. Escolha outro." }
  }

  revalidatePath("/barbershops/[id]", "page")
  revalidatePath("/bookings")
  return {}
}
