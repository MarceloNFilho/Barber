import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { GET as getDay } from "@/app/api/availability/route"
import { GET as getService } from "@/app/api/availability/[serviceId]/route"
import { cancelBooking, createBooking } from "@/features/bookings/actions"
import { toStartDate } from "@/features/bookings/domain/time-slots"
import {
  listConcludedBookings,
  listConfirmedBookings,
} from "@/features/bookings/server/queries"
import type { User } from "@/generated/prisma/client"
import { db } from "@/server/db"
import { getCurrentUser } from "@/server/session"
import {
  clearDatabase,
  createShop,
  createUser,
  getDay as getTestDay,
  getService as findService,
  getSlot,
} from "../support/fixtures"

vi.mock("@/server/session", () => ({ getCurrentUser: vi.fn() }))
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  unstable_cache: (read: unknown) => read,
}))

const SLOT_TAKEN = { ok: false, code: "slot-taken" }

function signIn(user: User | null) {
  vi.mocked(getCurrentUser).mockResolvedValue(
    user && { ...user, name: user.name ?? "", email: user.email ?? "" },
  )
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
    barba: findService(shop, "Barba"),
    cabelo: findService(shop, "Cabelo"),
    otherBarba: findService(otherShop, "Barba"),
  }
}

async function book(serviceId: string, startsAt: Date) {
  const professional = await db.professional.findFirstOrThrow({
    where: { barbershop: { services: { some: { id: serviceId } } } },
  })
  return db.booking.create({
    data: {
      userId: scenario.ana.id,
      serviceId,
      professionalId: professional.id,
      startsAt,
      endsAt: new Date(startsAt.getTime() + 30 * 60 * 1000),
    },
  })
}

let scenario: Awaited<ReturnType<typeof createScenario>>

beforeEach(async () => {
  scenario = await createScenario()
  signIn(scenario.ana)
})

const tomorrow = () => getTestDay(1)

describe("createBooking", () => {
  it("books for the signed-in client (BR-05)", async () => {
    const serviceId = scenario.barba.id
    const startsAt = getSlot(1, 10)
    const endsAt = getSlot(1, 10, 30)

    expect(
      await createBooking({ serviceId, day: tomorrow(), time: "10:00" }),
    ).toEqual({ ok: true, startsAt, endsAt })
    expect(await db.booking.findMany()).toMatchObject([
      { userId: scenario.ana.id, serviceId, startsAt, endsAt },
    ])
  })

  it("refuses without a session (BR-05)", async () => {
    signIn(null)
    await expect(
      createBooking({
        serviceId: scenario.barba.id,
        day: tomorrow(),
        time: "10:00",
      }),
    ).rejects.toThrow("Unauthenticated")
    expect(await db.booking.count()).toBe(0)
  })

  it("refuses a time in the past (BR-03)", async () => {
    const result = await createBooking({
      serviceId: scenario.barba.id,
      day: getTestDay(-1),
      time: "10:00",
    })
    expect(result).toEqual({ ok: false, code: "past-slot" })
    expect(await db.booking.count()).toBe(0)
  })

  it.each([
    ["a time between slots", "10:15"],
    ["a time before opening", "07:30"],
    ["a time after closing", "18:30"],
    ["something that is not a time", "x"],
  ])("refuses %s (BR-01)", async (_, time) => {
    const result = await createBooking({
      serviceId: scenario.barba.id,
      day: tomorrow(),
      time,
    })
    expect(result).toEqual({ ok: false, code: "invalid-slot" })
  })

  it("refuses an invalid day (BR-01)", async () => {
    const result = await createBooking({
      serviceId: scenario.barba.id,
      day: "2027-02-30",
      time: "10:00",
    })
    expect(result).toEqual({ ok: false, code: "invalid-slot" })
  })

  it("refuses a day the shop is closed (BR-01)", async () => {
    await db.openingHours.deleteMany({
      where: { barbershopId: scenario.shop.id },
    })
    const result = await createBooking({
      serviceId: scenario.barba.id,
      day: tomorrow(),
      time: "10:00",
    })
    expect(result).toEqual({ ok: false, code: "invalid-slot" })
  })

  it("refuses a service that does not exist", async () => {
    const result = await createBooking({
      serviceId: "x",
      day: tomorrow(),
      time: "10:00",
    })
    expect(result).toEqual({ ok: false, code: "service-not-found" })
  })

  it("refuses a slot taken by another service of the shop (BR-04)", async () => {
    const slot = { day: tomorrow(), time: "10:00" }
    await createBooking({ serviceId: scenario.barba.id, ...slot })

    signIn(scenario.bruno)
    expect(
      await createBooking({ serviceId: scenario.cabelo.id, ...slot }),
    ).toEqual(SLOT_TAKEN)
  })

  it("refuses a longer service that reaches the next booking (BR-04)", async () => {
    await db.barbershopService.update({
      where: { id: scenario.cabelo.id },
      data: { durationInMinutes: 60 },
    })
    const day = tomorrow()
    await createBooking({
      serviceId: scenario.barba.id,
      day,
      time: "10:30",
    })
    const serviceId = scenario.cabelo.id
    expect(await createBooking({ serviceId, day, time: "10:00" })).toEqual(
      SLOT_TAKEN,
    )
    expect(
      await createBooking({ serviceId, day, time: "09:30" }),
    ).toMatchObject({ ok: true })
  })

  it("accepts the same slot in another shop (BR-04)", async () => {
    const slot = { day: tomorrow(), time: "10:00" }
    await createBooking({ serviceId: scenario.barba.id, ...slot })

    signIn(scenario.bruno)
    expect(
      await createBooking({ serviceId: scenario.otherBarba.id, ...slot }),
    ).toMatchObject({ ok: true })
  })

  it("accepts one booking per professional in the same slot (BR-04)", async () => {
    await db.professional.create({
      data: { name: "Segundo", barbershopId: scenario.shop.id },
    })
    const results = []
    for (let index = 0; index < 3; index++) {
      results.push(
        await createBooking({
          serviceId: scenario.barba.id,
          day: tomorrow(),
          time: "10:00",
        }),
      )
    }
    expect(results.map(({ ok }) => ok)).toEqual([true, true, false])
  })

  it("lets only one of several simultaneous requests win (BR-04)", async () => {
    const serviceId = scenario.barba.id
    const day = tomorrow()
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        createBooking({ serviceId, day, time: "10:00" }),
      ),
    )

    expect(results.filter(({ ok }) => ok)).toHaveLength(1)
    expect(results.filter(({ ok }) => !ok)).toEqual(
      Array.from({ length: 4 }, () => SLOT_TAKEN),
    )
    expect(await db.booking.count()).toBe(1)
  })

  it("is protected by the database itself (BR-04)", async () => {
    await book(scenario.barba.id, getSlot(1, 10))
    await expect(book(scenario.cabelo.id, getSlot(1, 10, 15))).rejects.toThrow()
  })
})

describe("cancelBooking", () => {
  it("cancels the client's own booking and frees the time (BR-06)", async () => {
    const { id } = await book(scenario.barba.id, getSlot(1, 10))
    expect(await cancelBooking(id)).toEqual({ ok: true })
    expect(await listConfirmedBookings()).toEqual([])
    expect(await db.booking.findMany()).toMatchObject([
      { id, status: "CANCELLED" },
    ])

    expect(
      await createBooking({
        serviceId: scenario.barba.id,
        day: tomorrow(),
        time: "10:00",
      }),
    ).toMatchObject({ ok: true })
  })

  it("never cancels the booking of another client (BR-06)", async () => {
    const { id } = await book(scenario.barba.id, getSlot(1, 10))
    signIn(scenario.bruno)
    expect(await cancelBooking(id)).toEqual({ ok: false, code: "not-found" })
    expect(await db.booking.findMany()).toMatchObject([{ status: "CONFIRMED" }])
  })

  it("refuses without a session (BR-06)", async () => {
    const { id } = await book(scenario.barba.id, getSlot(1, 10))
    signIn(null)
    await expect(cancelBooking(id)).rejects.toThrow("Unauthenticated")
    expect(await db.booking.findMany()).toMatchObject([{ status: "CONFIRMED" }])
  })

  it("refuses to cancel after the booking time (BR-07)", async () => {
    const { id } = await book(scenario.barba.id, getSlot(-1, 10))
    expect(await cancelBooking(id)).toEqual({ ok: false, code: "too-late" })
    expect(await db.booking.findMany()).toMatchObject([{ status: "CONFIRMED" }])
  })
})

describe("availability", () => {
  const readService = (serviceId: string, query = "") =>
    getService(
      new NextRequest(`http://test/api/availability/${serviceId}${query}`),
      { params: Promise.resolve({ serviceId }) },
    )

  it("offers the free times of a service, and nothing else (BR-08)", async () => {
    await book(scenario.barba.id, getSlot(1, 10))
    await book(scenario.barba.id, getSlot(2, 11))
    await book(scenario.otherBarba.id, getSlot(1, 12))

    const day = tomorrow()
    const response = await readService(scenario.cabelo.id, `?day=${day}`)
    const body = await response.json()
    expect(Object.keys(body)).toEqual(["day", "freeTimes"])
    expect(body.day).toBe(day)
    expect(body.freeTimes).toHaveLength(20)
    expect(body.freeTimes).not.toContain("10:00")
  })

  it("refuses an invalid day and an unknown service", async () => {
    const invalid = await readService(scenario.barba.id, "?day=2027-02-30")
    expect(invalid.status).toBe(400)
    expect((await readService("x")).status).toBe(404)
  })

  it("offers the next open day of every shop, without bookings (BR-08)", async () => {
    const { day } = await (await getDay()).json()
    const startsAt = toStartDate(day, "18:00")
    await book(scenario.barba.id, startsAt)

    const body = await (await getDay()).json()
    expect(body.freeTimesByShop[scenario.shop.id]).not.toContain("18:00")
    expect(body.freeTimesByShop[scenario.otherShop.id]).toContain("18:00")
    expect(JSON.stringify(body)).not.toContain(scenario.ana.id)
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
    for (const date of [later, soon, old, recent]) await book(serviceId, date)
    signIn(scenario.bruno)
    await createBooking({ serviceId, day: getTestDay(2), time: "10:00" })
    signIn(scenario.ana)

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
