import { expect, test } from "@playwright/test"
import { createPrismaClient } from "../../src/server/create-prisma-client"
import { getTestDatabaseUrl } from "../support/database-url"
import {
  clearDatabase,
  createSession,
  createShop,
  createUser,
} from "../support/fixtures"

const db = createPrismaClient(getTestDatabaseUrl("e2e"))
const SESSION_TOKEN = "e2e-session"

test.beforeEach(async () => {
  await clearDatabase(db)
  const user = await createUser(db, "Ana Teste")
  await createSession(db, user.id, SESSION_TOKEN)
  await createShop(db, "Navalha", [{ name: "Barba", price: 40 }])
  await createShop(db, "Tesoura", [{ name: "Corte de Cabelo", price: 60 }])
})

test.afterAll(() => db.$disconnect())

test("a client filters, books and cancels", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: "next-auth.session-token", value: SESSION_TOKEN, url: baseURL },
  ])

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
  expect(await db.booking.count()).toBe(1)

  await page.getByRole("link", { name: "Ver agendamentos" }).click()
  await page.getByRole("button", { name: /10:00/ }).click()
  await page.getByRole("button", { name: "Cancelar reserva" }).click()
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Cancelar reserva" })
    .click()
  await expect(page.getByText("Nenhum horário marcado")).toBeVisible()
  expect(await db.booking.count()).toBe(0)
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
  baseURL,
}) => {
  await page.route("https://accounts.google.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "Google" }),
  )
  await page.goto("/barbershops")
  await page.getByRole("link", { name: "Navalha", exact: true }).click()
  await page.getByRole("button", { name: "Reservar Barba" }).click()
  await page.getByRole("button", { name: "Continuar com o Google" }).click()
  await page.waitForURL(/accounts\.google\.com/)

  await context.addCookies([
    { name: "next-auth.session-token", value: SESSION_TOKEN, url: baseURL },
  ])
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
