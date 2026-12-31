import { createAuthClient } from "better-auth/react"

const authClient = createAuthClient()

export const { useSession } = authClient

export async function signInWithGoogle() {
  const { error } = await authClient.signIn.social({
    provider: "google",
    callbackURL: window.location.href,
  })
  if (error) throw new Error(`Sign-in answered ${error.status}`)
}

export async function signOut() {
  const { error } = await authClient.signOut()
  if (error) throw new Error(`Sign-out answered ${error.status}`)
}
