import "server-only"

import type { PrismaClient } from "@/generated/prisma/client"
import { createPrismaClient } from "./create-prisma-client"

declare global {
  var cachedPrisma: PrismaClient | undefined
}

export const db =
  global.cachedPrisma ?? createPrismaClient(process.env.DATABASE_URL)

if (process.env.NODE_ENV !== "production") global.cachedPrisma = db
