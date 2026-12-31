import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../../generated/prisma/client.ts"

const CONNECTION_TIMEOUT_IN_MS = 15_000

export function createPrismaClient(connectionString: string | undefined) {
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      connectionTimeoutMillis: CONNECTION_TIMEOUT_IN_MS,
    }),
  })
}
