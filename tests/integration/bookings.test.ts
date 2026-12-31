import { getServerSession } from "next-auth"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createBooking } from "@/app/_actions/create-booking"
import { deleteBooking } from "@/app/_actions/delete-booking"
import { getBookings } from "@/app/_actions/get-bookings"
import { getDayAvailability } from "@/app/_actions/get-day-availability"
import { getConcludedBookings } from "@/app/_data/get-concluded-bookings"
import { getConfirmedBookings } from "@/app/_data/get-confirmed-bookings"
import { db } from "@/app/_lib/prisma"
import {
  clearDatabase,
  createShop,
  createUser,
  getSlot,
} from "../support/fixtures"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

const SLOT_TAKEN = "Esse horário acabou de ser reservado. Escolha outro."
const DAY_IN_MS = 24 * 60 * 60 * 1000

function signIn(user: { id: string } | null) {
  vi.mocked(getServerSession).mockResolvedValue(user && { user })
}

async function createScenario() {
  await clearDatabase(db)
  const [ana, bruno, shop, otherShop] = await Promise.all([
    createUser(db, "Ana"),
    createUser(db, "Bruno"),
    createShop(db, "Navalha", [
      { name: "Barba", price: 40 },
      { name: "Cabelo", price: 60 },
    ]),
    createShop(db, "Tesoura", [{ name: "Barba", price: 35 }]),
  ])
  return { ana, bruno, shop, otherShop }
}

let scenario: Awaited<ReturnType<typeof createScenario>>

beforeEach(async () => {
  scenario = await createScenario()
  signIn(scenario.ana)
})

describe("createBooking", () => {
  it("books for the signed-in client (BR-05)", async () => {
    const date = getSlot(1, 10)
    const serviceId = scenario.shop.services[0].id

    expect(await createBooking({ serviceId, date })).toEqual({})
    expect(await db.booking.findMany()).toMatchObject([
      { userId: scenario.ana.id, serviceId, date },
    ])
  })

  it("refuses without a session (BR-05)", async () => {
    signIn(null)
    await expect(
      createBooking({
        serviceId: scenario.shop.services[0].id,
        date: getSlot(1, 10),
      }),
    ).rejects.toThrow("Usuário não autenticado.")
    expect(await db.booking.count()).toBe(0)
  })

  it("refuses a time in the past (BR-03)", async () => {
    const result = await createBooking({
      serviceId: scenario.shop.services[0].id,
      date: getSlot(-1, 10),
    })
    expect(result.error).toBe("Esse horário já passou. Escolha outro.")
    expect(await db.booking.count()).toBe(0)
  })

  it.each([
    ["a time between slots", () => getSlot(1, 10, 15)],
    ["an invalid date", () => new Date("x")],
  ])("refuses %s (BR-01)", async (_, getDate) => {
    const result = await createBooking({
      serviceId: scenario.shop.services[0].id,
      date: getDate(),
    })
    expect(result.error).toBe("Horário inválido.")
  })

  it("refuses a service that does not exist", async () => {
    const result = await createBooking({ serviceId: "x", date: getSlot(1, 10) })
    expect(result.error).toBe("Serviço não encontrado.")
  })

  it("refuses a slot taken by another service of the shop (BR-04)", async () => {
    const [first, second] = scenario.shop.services
    const date = getSlot(1, 10)
    await createBooking({ serviceId: first.id, date })

    signIn(scenario.bruno)
    const result = await createBooking({ serviceId: second.id, date })
    expect(result.error).toBe(SLOT_TAKEN)
  })

  it("accepts the same slot in another shop (BR-04)", async () => {
    const date = getSlot(1, 10)
    await createBooking({ serviceId: scenario.shop.services[0].id, date })

    signIn(scenario.bruno)
    const serviceId = scenario.otherShop.services[0].id
    expect(await createBooking({ serviceId, date })).toEqual({})
  })

  it("lets only one of several simultaneous requests win (BR-04)", async () => {
    const date = getSlot(1, 10)
    const serviceId = scenario.shop.services[0].id
    const results = await Promise.all(
      Array.from({ length: 5 }, () => createBooking({ serviceId, date })),
    )

    expect(results.filter(({ error }) => !error)).toHaveLength(1)
    expect(results.filter(({ error }) => error === SLOT_TAKEN)).toHaveLength(4)
    expect(await db.booking.count()).toBe(1)
  })

  it.todo("refuses a time outside opening hours (BR-01)")
})

describe("deleteBooking", () => {
  async function bookAsAna() {
    const booking = await db.booking.create({
      data: {
        userId: scenario.ana.id,
        serviceId: scenario.shop.services[0].id,
        date: getSlot(1, 10),
      },
    })
    return booking.id
  }

  it("cancels the client's own booking (BR-06)", async () => {
    await deleteBooking(await bookAsAna())
    expect(await db.booking.count()).toBe(0)
  })

  it("never cancels the booking of another client (BR-06)", async () => {
    const id = await bookAsAna()
    signIn(scenario.bruno)
    await expect(deleteBooking(id)).rejects.toThrow(
      "Agendamento não encontrado.",
    )
    expect(await db.booking.count()).toBe(1)
  })

  it("refuses without a session (BR-06)", async () => {
    const id = await bookAsAna()
    signIn(null)
    await expect(deleteBooking(id)).rejects.toThrow("Usuário não autenticado.")
    expect(await db.booking.count()).toBe(1)
  })

  it.todo("refuses to cancel after the booking time (BR-07)")
})

describe("availability", () => {
  const book = (serviceId: string, date: Date) =>
    db.booking.create({ data: { userId: scenario.ana.id, serviceId, date } })

  it("shows the busy times of the shop, without ids or clients (BR-08)", async () => {
    const date = getSlot(1, 10)
    const [first, second] = scenario.shop.services
    await book(first.id, date)
    await book(first.id, getSlot(2, 10))
    await book(scenario.otherShop.services[0].id, getSlot(1, 11))

    expect(await getBookings({ serviceId: second.id, date })).toEqual([
      { date },
    ])
  })

  it("groups the busy times of the day by shop (BR-08)", async () => {
    await book(scenario.shop.services[0].id, getSlot(1, 10))
    await book(scenario.shop.services[1].id, getSlot(1, 11))
    await book(scenario.otherShop.services[0].id, getSlot(2, 10))

    const busy = await getDayAvailability({
      from: getSlot(1, 0),
      to: getSlot(1, 23, 59),
    })
    expect(Object.keys(busy)).toEqual([scenario.shop.id])
    expect(busy[scenario.shop.id]).toHaveLength(2)
  })

  it.each([
    ["longer than a day", 2 * DAY_IN_MS],
    ["reversed", -DAY_IN_MS],
    ["invalid", NaN],
  ])("refuses a period that is %s", async (_, range) => {
    const from = getSlot(1, 0)
    await expect(
      getDayAvailability({ from, to: new Date(from.getTime() + range) }),
    ).rejects.toThrow("Período inválido.")
  })
})

describe("client bookings", () => {
  it("separates confirmed from concluded and hides other clients (BR-06)", async () => {
    const serviceId = scenario.shop.services[0].id
    const [soon, later, recent, old] = [
      getSlot(1, 10),
      getSlot(3, 10),
      getSlot(-1, 10),
      getSlot(-9, 10),
    ]
    await db.booking.createMany({
      data: [
        ...[later, soon, old, recent].map((date) => ({
          userId: scenario.ana.id,
          serviceId,
          date,
        })),
        { userId: scenario.bruno.id, serviceId, date: getSlot(2, 10) },
      ],
    })

    const confirmed = await getConfirmedBookings()
    const concluded = await getConcludedBookings()
    expect(confirmed.map(({ date }) => date)).toEqual([soon, later])
    expect(concluded.map(({ date }) => date)).toEqual([recent, old])
  })

  it("returns nothing without a session (BR-06)", async () => {
    signIn(null)
    expect(await getConfirmedBookings()).toEqual([])
    expect(await getConcludedBookings()).toEqual([])
  })
})
