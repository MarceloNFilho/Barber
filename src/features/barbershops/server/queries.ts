import "server-only"

import { db } from "@/server/db"
import { cache } from "react"
import type {
  BarbershopDetails,
  BarbershopOffer,
  BarbershopSuggestion,
} from "../domain/types"

const MAX_SUGGESTIONS = 5

const nameContains = (term: string) => ({
  name: { contains: term, mode: "insensitive" as const },
})

export async function listBarbershopOffers(
  title?: string,
): Promise<BarbershopOffer[]> {
  const barbershops = await db.barbershop.findMany({
    where: title ? nameContains(title) : {},
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      address: true,
      imageUrl: true,
      services: { select: { name: true, price: true } },
    },
  })

  return barbershops.map((barbershop) => ({
    ...barbershop,
    services: barbershop.services.map(({ name, price }) => ({
      name,
      price: price.toNumber(),
    })),
  }))
}

export const getBarbershop = cache(
  async (id: string): Promise<BarbershopDetails | null> => {
    const barbershop = await db.barbershop.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        address: true,
        imageUrl: true,
        description: true,
        phones: true,
        services: {
          select: {
            id: true,
            name: true,
            description: true,
            imageUrl: true,
            price: true,
          },
        },
      },
    })
    if (!barbershop) return null

    return {
      ...barbershop,
      services: barbershop.services.map((service) => ({
        ...service,
        price: service.price.toNumber(),
      })),
    }
  },
)

export function findBarbershopSuggestions(
  term: string,
): Promise<BarbershopSuggestion[]> {
  return db.barbershop.findMany({
    where: nameContains(term),
    select: { id: true, name: true, address: true, imageUrl: true },
    orderBy: { name: "asc" },
    take: MAX_SUGGESTIONS,
  })
}
