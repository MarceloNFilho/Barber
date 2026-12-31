import { createPrismaClient } from "../../src/server/create-prisma-client"
import { getTestDatabaseUrl } from "./database-url"
import { clearDatabase, createShop } from "./fixtures"
import { migrate } from "./migrate"

export default async function setup() {
  const databaseUrl = getTestDatabaseUrl("e2e")
  migrate(databaseUrl)

  const db = createPrismaClient(databaseUrl)
  await clearDatabase(db)
  await createShop(db, "Navalha", [{ name: "Barba", price: 40 }])
  await createShop(db, "Tesoura", [{ name: "Corte de Cabelo", price: 60 }])
  await db.$disconnect()
}
