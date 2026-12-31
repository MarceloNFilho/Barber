"use client"

import { signOut, useSession } from "next-auth/react"

export function useAccount() {
  const { data, status } = useSession()
  const user = data?.user

  return {
    user,
    firstName: user?.name?.split(" ")[0],
    status,
    signOut: () => signOut({ callbackUrl: "/" }),
  }
}
