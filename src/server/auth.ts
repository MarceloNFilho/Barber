import "server-only"

import { prismaAdapter } from "better-auth/adapters/prisma"
import { betterAuth } from "better-auth/minimal"
import { db } from "./db"

const ALLOWED_HOSTS = ["barber-smoky-rho.vercel.app", "localhost:*"]
const SESSION_COOKIE_SECONDS = 5 * 60

export const auth = betterAuth({
  appName: "Lozzato BarberShop",
  baseURL: {
    allowedHosts: [...ALLOWED_HOSTS, process.env.VERCEL_URL ?? ""].filter(
      Boolean,
    ),
  },
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: "postgresql" }),
  advanced: { database: { joins: true } },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
  account: { encryptOAuthTokens: true },
  session: {
    cookieCache: { enabled: true, maxAge: SESSION_COOKIE_SECONDS },
  },
  telemetry: { enabled: false },
})
