"use server"

import { db } from "../_lib/prisma"

export async function searchBarbershops(query: string) {
  const term = String(query).trim().slice(0, 80)
  if (!term) return []

  return db.barbershop.findMany({
    where: { name: { contains: term, mode: "insensitive" } },
    select: { id: true, name: true, address: true, imageUrl: true },
    orderBy: { name: "asc" },
    take: 5,
  })
}
