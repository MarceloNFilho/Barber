import "server-only"

import { getServerSession } from "next-auth"
import { cache } from "react"
import { authOptions } from "./auth"

export const getCurrentUser = cache(async () => {
  const session = await getServerSession(authOptions)
  return session?.user ?? null
})
