import type { PrismaClient } from "../../src/generated/prisma/client"
import { addDays, getShopDay, toShopDate } from "../../src/lib/shop-time"

const DAY_IN_MS = 24 * 60 * 60 * 1000

export async function clearClients(db: PrismaClient) {
  await db.booking.deleteMany()
  await db.user.deleteMany()
}

export async function clearDatabase(db: PrismaClient) {
  await clearClients(db)
  await db.professional.deleteMany()
  await db.barbershopService.deleteMany()
  await db.barbershop.deleteMany()
}

export function createShop(
  db: PrismaClient,
  name: string,
  services: { name: string; price: number }[],
) {
  return db.barbershop.create({
    data: {
      name,
      address: "Rua de Teste, 100",
      phones: ["(11) 90000-0000"],
      description: "Barbearia de teste",
      imageUrl: "/hero.jpg",
      professionals: { create: { name: "Equipe" } },
      openingHours: {
        create: Array.from({ length: 7 }, (_, weekday) => ({
          weekday,
          opensAtMinutes: 8 * 60,
          closesAtMinutes: 18 * 60 + 30,
        })),
      },
      services: {
        create: services.map((service) => ({
          ...service,
          description: "Serviço de teste",
          imageUrl: "/hero.jpg",
        })),
      },
    },
    include: { services: true, professionals: true },
  })
}

export function createUser(db: PrismaClient, name: string) {
  const email = `${encodeURIComponent(name)}@example.com`
  return db.user.create({ data: { name, email } })
}

export function createSession(db: PrismaClient, userId: string, token: string) {
  return db.session.create({
    data: {
      userId,
      token,
      expiresAt: new Date(Date.now() + DAY_IN_MS),
    },
  })
}

export function getSlot(daysAhead: number, hours: number, minutes = 0) {
  return toShopDate(getDay(daysAhead), hours * 60 + minutes)
}

export const getDay = (daysAhead: number) =>
  addDays(getShopDay(new Date()), daysAhead)

export function getService<Service extends { name: string }>(
  shop: { services: Service[] },
  name: string,
) {
  const service = shop.services.find((candidate) => candidate.name === name)
  if (!service) throw new Error(`Missing service ${name}`)
  return service
}
