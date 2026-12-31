import "server-only"

import { db } from "@/server/db"
import { unstable_cache } from "next/cache"
import type {
  BarbershopDetails,
  ServiceDetails,
  ShopSchedule,
} from "../domain/types"

const CATALOG_KEY = "barbershop-catalog-v1"
const FRESH_FOR_SECONDS = 5 * 60

export interface CatalogService extends ServiceDetails {
  durationInMinutes: number
}

export interface CatalogShop extends BarbershopDetails {
  services: CatalogService[]
  schedule: ShopSchedule
}

async function readCatalog(): Promise<CatalogShop[]> {
  const barbershops = await db.barbershop.findMany({
    orderBy: { name: "asc" },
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
          durationInMinutes: true,
        },
      },
      openingHours: {
        select: { weekday: true, opensAtMinutes: true, closesAtMinutes: true },
      },
      professionals: { select: { id: true }, orderBy: { createdAt: "asc" } },
    },
  })

  return barbershops.map(
    ({ services, openingHours, professionals, ...barbershop }) => ({
      ...barbershop,
      services: services.map((service) => ({
        ...service,
        price: service.price.toNumber(),
      })),
      schedule: {
        openingHours,
        professionalIds: professionals.map(({ id }) => id),
      },
    }),
  )
}

export const getCatalog = unstable_cache(readCatalog, [CATALOG_KEY], {
  tags: ["barbershops"],
  revalidate: FRESH_FOR_SECONDS,
})

export async function findCatalogService(serviceId: string) {
  for (const { services, schedule } of await getCatalog()) {
    const service = services.find(({ id }) => id === serviceId)
    if (service) {
      return { schedule, durationInMinutes: service.durationInMinutes }
    }
  }
  return null
}
