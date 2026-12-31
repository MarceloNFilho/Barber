import { getServerSession } from "next-auth"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ZodError } from "zod"
import {
  cancelBooking,
  createBooking,
  getBusyDatesByShop,
  getShopBusyDates,
} from "@/features/bookings/actions"
import {
  listConcludedBookings,
  listConfirmedBookings,
} from "@/features/bookings/server/queries"
import { db } from "@/server/db"
import {
  clearDatabase,
  createShop,
  createUser,
  getService,
  getSlot,
} from "../support/fixtures"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

const SLOT_TAKEN = { ok: false, code: "slot-taken" }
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
  return {
    ana,
    bruno,
    shop,
    otherShop,
    barba: getService(shop, "Barba"),
    cabelo: getService(shop, "Cabelo"),
    otherBarba: getService(otherShop, "Barba"),
  }
}

let scenario: Awaited<ReturnType<typeof createScenario>>

beforeEach(async () => {
  scenario = await createScenario()
  signIn(scenario.ana)
})

describe("createBooking", () => {
  it("books for the signed-in client (BR-05)", async () => {
    const date = getSlot(1, 10)
    const serviceId = scenario.barba.id

    expect(await createBooking({ serviceId, date })).toEqual({ ok: true })
    expect(await db.booking.findMany()).toMatchObject([
      { userId: scenario.ana.id, serviceId, date },
    ])
  })

  it("refuses without a session (BR-05)", async () => {
    signIn(null)
    await expect(
      createBooking({
        serviceId: scenario.barba.id,
        date: getSlot(1, 10),
      }),
    ).rejects.toThrow("Unauthenticated")
    expect(await db.booking.count()).toBe(0)
  })

  it("refuses a time in the past (BR-03)", async () => {
    const result = await createBooking({
      serviceId: scenario.barba.id,
      date: getSlot(-1, 10),
    })
    expect(result).toEqual({ ok: false, code: "past-slot" })
    expect(await db.booking.count()).toBe(0)
  })

  it.each([
    ["a time between slots", () => getSlot(1, 10, 15)],
    ["an invalid date", () => new Date("x")],
  ])("refuses %s (BR-01)", async (_, getDate) => {
    const result = await createBooking({
      serviceId: scenario.barba.id,
      date: getDate(),
    })
    expect(result).toEqual({ ok: false, code: "invalid-slot" })
  })

  it("refuses a service that does not exist", async () => {
    const result = await createBooking({ serviceId: "x", date: getSlot(1, 10) })
    expect(result).toEqual({ ok: false, code: "service-not-found" })
  })

  it("refuses a slot taken by another service of the shop (BR-04)", async () => {
    const { barba: first, cabelo: second } = scenario
    const date = getSlot(1, 10)
    await createBooking({ serviceId: first.id, date })

    signIn(scenario.bruno)
    const result = await createBooking({ serviceId: second.id, date })
    expect(result).toEqual(SLOT_TAKEN)
  })

  it("accepts the same slot in another shop (BR-04)", async () => {
    const date = getSlot(1, 10)
    await createBooking({ serviceId: scenario.barba.id, date })

    signIn(scenario.bruno)
    const serviceId = scenario.otherBarba.id
    expect(await createBooking({ serviceId, date })).toEqual({ ok: true })
  })

  it("lets only one of several simultaneous requests win (BR-04)", async () => {
    const date = getSlot(1, 10)
    const serviceId = scenario.barba.id
    const results = await Promise.all(
      Array.from({ length: 5 }, () => createBooking({ serviceId, date })),
    )

    expect(results.filter(({ ok }) => ok)).toHaveLength(1)
    expect(results.filter(({ ok }) => !ok)).toEqual(
      Array.from({ length: 4 }, () => SLOT_TAKEN),
    )
    expect(await db.booking.count()).toBe(1)
  })

  it.todo("refuses a time outside opening hours (BR-01)")
})

describe("cancelBooking", () => {
  async function bookAsAna() {
    const booking = await db.booking.create({
      data: {
        userId: scenario.ana.id,
        serviceId: scenario.barba.id,
        date: getSlot(1, 10),
      },
    })
    return booking.id
  }

  it("cancels the client's own booking (BR-06)", async () => {
    expect(await cancelBooking(await bookAsAna())).toEqual({ ok: true })
    expect(await db.booking.count()).toBe(0)
  })

  it("never cancels the booking of another client (BR-06)", async () => {
    const id = await bookAsAna()
    signIn(scenario.bruno)
    expect(await cancelBooking(id)).toEqual({ ok: false, code: "not-found" })
    expect(await db.booking.count()).toBe(1)
  })

  it("refuses without a session (BR-06)", async () => {
    const id = await bookAsAna()
    signIn(null)
    await expect(cancelBooking(id)).rejects.toThrow("Unauthenticated")
    expect(await db.booking.count()).toBe(1)
  })

  it.todo("refuses to cancel after the booking time (BR-07)")
})

describe("availability", () => {
  const book = (serviceId: string, date: Date) =>
    db.booking.create({ data: { userId: scenario.ana.id, serviceId, date } })

  it("shows the busy times of the shop, without ids or clients (BR-08)", async () => {
    const date = getSlot(1, 10)
    const { barba: first, cabelo: second } = scenario
    await book(first.id, date)
    await book(first.id, getSlot(2, 10))
    await book(scenario.otherBarba.id, getSlot(1, 11))

    await book(second.id, getSlot(1, 12))

    expect(
      await getShopBusyDates({ barbershopId: scenario.shop.id, day: date }),
    ).toEqual([date, getSlot(1, 12)])
  })

  it("groups the busy times of the day by shop (BR-08)", async () => {
    await book(scenario.barba.id, getSlot(1, 10))
    await book(scenario.cabelo.id, getSlot(1, 11))
    await book(scenario.otherBarba.id, getSlot(2, 10))

    const busy = await getBusyDatesByShop({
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
      getBusyDatesByShop({ from, to: new Date(from.getTime() + range) }),
    ).rejects.toThrow(ZodError)
  })
})

describe("client bookings", () => {
  it("separates confirmed from concluded and hides other clients (BR-06)", async () => {
    const serviceId = scenario.barba.id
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

    const confirmed = await listConfirmedBookings()
    const concluded = await listConcludedBookings()
    expect(confirmed.map(({ date }) => date)).toEqual([soon, later])
    expect(concluded.map(({ date }) => date)).toEqual([recent, old])
  })

  it("returns nothing without a session (BR-06)", async () => {
    signIn(null)
    expect(await listConfirmedBookings()).toEqual([])
    expect(await listConcludedBookings()).toEqual([])
  })
})
