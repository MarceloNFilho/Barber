import { expect, test } from "@playwright/test"
import { createPrismaClient } from "../../src/server/create-prisma-client"
import { signCookie } from "../support/auth-secret"
import { getTestDatabaseUrl } from "../support/database-url"
import { clearClients, createSession, createUser } from "../support/fixtures"

const db = createPrismaClient(getTestDatabaseUrl("e2e"))
const SESSION_TOKEN = "e2e-session"
const SESSION_COOKIE = {
  name: "__Secure-better-auth.session_token",
  value: signCookie(SESSION_TOKEN),
  domain: "localhost",
  path: "/",
  secure: true,
}

const getShopTime = (date: Date) =>
  date.toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  })

test.beforeEach(async () => {
  await clearClients(db)
  const user = await createUser(db, "Ana Teste")
  await createSession(db, user.id, SESSION_TOKEN)
})

test.afterAll(() => db.$disconnect())

test("a client filters, books and cancels", async ({ page, context }) => {
  await context.addCookies([SESSION_COOKIE])

  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Olá, Ana" })).toBeVisible()

  await page.getByRole("button", { name: "Barba", exact: true }).click()
  await expect(page.getByRole("link", { name: "Tesoura" })).toHaveCount(0)
  await page.getByRole("link", { name: "Navalha", exact: true }).click()

  await page.getByRole("button", { name: "Reservar Barba" }).click()
  const window = page.getByRole("dialog")
  const day = new Date()
  day.setDate(day.getDate() + 2)
  const dayNumber = Number(
    day.toLocaleDateString("en-US", {
      day: "numeric",
      timeZone: "America/Sao_Paulo",
    }),
  )
  await window
    .getByRole("gridcell", { name: new RegExp(`^${dayNumber}\\b`) })
    .and(page.locator(":enabled"))
    .first()
    .click()
  await window.getByRole("button", { name: "10:00", exact: true }).click()
  await window.getByRole("button", { name: "Confirmar reserva" }).click()
  await expect(
    page.getByRole("heading", { name: "Horário reservado" }),
  ).toBeVisible()
  const booking = await db.booking.findFirstOrThrow()
  expect(getShopTime(booking.startsAt)).toBe("10:00")

  await page.getByRole("link", { name: "Ver agendamentos" }).click()
  await page.getByRole("button", { name: /10:00/ }).click()
  await page.getByRole("button", { name: "Cancelar reserva" }).click()
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Cancelar reserva" })
    .click()
  await expect(page.getByText("Nenhum horário marcado")).toBeVisible()
  expect(await db.booking.count({ where: { status: "CONFIRMED" } })).toBe(0)
})

test("a visitor is asked to sign in before booking", async ({ page }) => {
  await page.goto("/barbershops")
  await page.getByRole("link", { name: "Navalha", exact: true }).click()
  await page.getByRole("button", { name: "Reservar Barba" }).click()
  await expect(
    page.getByRole("dialog").getByRole("button", { name: /Google/ }),
  ).toBeVisible()
  expect(await db.booking.count()).toBe(0)
})

test("a booking started before signing in is waiting afterwards (BR-09)", async ({
  page,
  context,
}) => {
  await page.route("https://accounts.google.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "Google" }),
  )
  await page.goto("/barbershops")
  await page.getByRole("link", { name: "Navalha", exact: true }).click()
  await page.getByRole("button", { name: "Reservar Barba" }).click()
  await page.getByRole("button", { name: "Continuar com o Google" }).click()
  await page.waitForURL(/accounts\.google\.com/)

  await context.addCookies([SESSION_COOKIE])
  await page.goto("/barbershops")
  const window = page.getByRole("dialog")
  await expect(window.getByRole("heading", { name: "Barba" })).toBeVisible()
  await expect(window.getByText("Navalha")).toBeVisible()

  await page.reload()
  await expect(
    page
      .getByRole("button", { name: /Ana/ })
      .or(page.getByRole("button", { name: "Abrir menu" })),
  ).toBeVisible()
  await expect(window).toHaveCount(0)
})

test("a client signs out", async ({ page, context }) => {
  await context.addCookies([SESSION_COOKIE])
  await page.goto("/bookings")
  await page
    .getByRole("button", { name: "Abrir menu" })
    .or(page.getByRole("button", { name: /Ana/ }))
    .click()
  await page
    .getByRole("button", { name: "Sair da conta" })
    .or(page.getByRole("menuitem", { name: "Sair da conta" }))
    .click()
  await expect(
    page.getByRole("heading", { name: "Reserve seu horário" }),
  ).toBeVisible()
  expect(await db.session.count()).toBe(0)
})
