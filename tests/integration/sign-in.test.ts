import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { auth } from "@/server/auth"
import { db } from "@/server/db"
import { clearDatabase } from "../support/fixtures"

const ORIGIN = "http://localhost:3000"
const GOOGLE_ID = "google-ana"
const EMAIL = "ana@example.com"

const encode = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString("base64url")

const idToken = [
  encode({ alg: "RS256", typ: "JWT" }),
  encode({
    iss: "https://accounts.google.com",
    aud: "test",
    sub: GOOGLE_ID,
    email: EMAIL,
    email_verified: true,
    name: "Ana Teste",
    exp: Math.floor(Date.now() / 1000) + 3600,
  }),
  "signature",
].join(".")

const readCookies = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ")

async function signInWithGoogle() {
  const start = await auth.handler(
    new Request(`${ORIGIN}/api/auth/sign-in/social`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN },
      body: JSON.stringify({ provider: "google", callbackURL: "/bookings" }),
    }),
  )
  const googleUrl = new URL((await start.json()).url)
  const state = googleUrl.searchParams.get("state") ?? ""
  const finish = await auth.handler(
    new Request(
      `${ORIGIN}/api/auth/callback/google?code=code&state=${encodeURIComponent(state)}`,
      { headers: { Cookie: readCookies(start) } },
    ),
  )
  return { googleUrl, finish }
}

beforeEach(async () => {
  await clearDatabase(db)
  vi.stubGlobal("fetch", async () =>
    Response.json({
      access_token: "access",
      id_token: idToken,
      token_type: "Bearer",
      expires_in: 3600,
    }),
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe("sign-in with Google", () => {
  it("returns to the address registered at Google", async () => {
    const { googleUrl } = await signInWithGoogle()
    expect(googleUrl.host).toBe("accounts.google.com")
    expect(googleUrl.searchParams.get("redirect_uri")).toBe(
      `${ORIGIN}/api/auth/callback/google`,
    )
  })

  it("keeps the client who used the previous sign-in (BR-06)", async () => {
    const ana = await db.user.create({
      data: {
        name: "Ana",
        email: EMAIL,
        accounts: { create: { providerId: "google", accountId: GOOGLE_ID } },
      },
    })

    const { finish } = await signInWithGoogle()
    expect(finish.status).toBe(302)
    expect(finish.headers.get("location")).toBe("/bookings")
    expect(await db.user.count()).toBe(1)
    expect(await db.session.findMany()).toMatchObject([{ userId: ana.id }])

    const session = await auth.api.getSession({
      headers: new Headers({
        Host: "localhost:3000",
        Cookie: readCookies(finish),
      }),
    })
    expect(session?.user.id).toBe(ana.id)
  })

  it("creates a new client and encrypts the Google access token", async () => {
    await signInWithGoogle()
    expect(await db.user.findMany()).toMatchObject([
      { name: "Ana Teste", email: EMAIL, emailVerified: true },
    ])
    const account = await db.account.findFirstOrThrow()
    expect(account.accessToken).not.toBe("access")
  })

  it("ignores a session cookie without a valid signature (BR-06)", async () => {
    await signInWithGoogle()
    const { token } = await db.session.findFirstOrThrow()
    const session = await auth.api.getSession({
      headers: new Headers({
        Host: "localhost:3000",
        Cookie: `better-auth.session_token=${token}.x`,
      }),
    })
    expect(session).toBeNull()
  })
})
