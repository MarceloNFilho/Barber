"use client"

import { useRouter } from "next/navigation"
import { signOut, useSession } from "../auth-client"

type AccountStatus = "loading" | "authenticated" | "unauthenticated"

export function useAccount() {
  const router = useRouter()
  const { data, isPending } = useSession()
  const user = data?.user

  const status: AccountStatus = user
    ? "authenticated"
    : isPending
      ? "loading"
      : "unauthenticated"

  return {
    user,
    firstName: user?.name?.split(" ")[0],
    status,
    signOut: () => {
      signOut()
        .then(() => {
          router.push("/")
          router.refresh()
        })
        .catch(console.error)
    },
  }
}
