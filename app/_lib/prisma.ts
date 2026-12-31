import { PrismaClient } from "@prisma/client"

declare global {
  var cachedPrisma: PrismaClient
}

// O Neon suspende o banco quando fica ocioso, e acordá-lo pode passar dos 5s
// de espera padrão do Prisma, o que derrubaria a primeira visita.
function getDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) return undefined

  const url = new URL(databaseUrl)
  if (!url.searchParams.has("connect_timeout")) {
    url.searchParams.set("connect_timeout", "15")
  }
  return url.toString()
}

function createPrismaClient() {
  return new PrismaClient({ datasourceUrl: getDatabaseUrl() })
}

let prisma: PrismaClient
if (process.env.NODE_ENV === "production") {
  prisma = createPrismaClient()
} else {
  if (!global.cachedPrisma) {
    global.cachedPrisma = createPrismaClient()
  }
  prisma = global.cachedPrisma
}

export const db = prisma
