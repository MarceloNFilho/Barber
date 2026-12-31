import { createHmac } from "node:crypto"

export const TEST_AUTH_SECRET = "only-for-tests-only-for-tests-only"

export function signCookie(value: string) {
  const signature = createHmac("sha256", TEST_AUTH_SECRET)
    .update(value)
    .digest("base64")
  return encodeURIComponent(`${value}.${signature}`)
}
