import type { PrismaClient } from "../../src/generated/prisma/client"

const DAY_IN_MS = 24 * 60 * 60 * 1000

export async function clearDatabase(db: PrismaClient) {
  await db.booking.deleteMany()
  await db.barbershopService.deleteMany()
  await db.barbershop.deleteMany()
  await db.user.deleteMany()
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
      services: {
        create: services.map((service) => ({
          ...service,
          description: "Serviço de teste",
          imageUrl: "/hero.jpg",
        })),
      },
    },
    include: { services: true },
  })
}

export function createUser(db: PrismaClient, name: string) {
  return db.user.create({ data: { name } })
}

export function createSession(
  db: PrismaClient,
  userId: string,
  sessionToken: string,
) {
  return db.session.create({
    data: {
      userId,
      sessionToken,
      expires: new Date(Date.now() + DAY_IN_MS),
    },
  })
}

export function getSlot(daysAhead: number, hours: number, minutes = 0) {
  const date = new Date()
  date.setDate(date.getDate() + daysAhead)
  date.setHours(hours, minutes, 0, 0)
  return date
}

export function getService<Service extends { name: string }>(
  shop: { services: Service[] },
  name: string,
) {
  const service = shop.services.find((candidate) => candidate.name === name)
  if (!service) throw new Error(`Missing service ${name}`)
  return service
}
