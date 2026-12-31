import { describe, expect, it } from "vitest"
import {
  getFreeTimes,
  getNextOpenDay,
  parseTime,
  toStartDate,
} from "./time-slots"

const TODAY = "2027-01-15"
const TOMORROW = "2027-01-16"
const NOW = new Date("2027-01-15T13:10:00-03:00")

const schedule = {
  openingHours: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    opensAtMinutes: 8 * 60,
    closesAtMinutes: 18 * 60 + 30,
  })),
  durationInMinutes: 30,
}
const request = {
  ...schedule,
  day: TOMORROW,
  professionalIds: ["ana"],
  busyPeriods: [],
  now: NOW,
}
const busy = (professionalId: string, start: string, end: string) => ({
  professionalId,
  startsAt: new Date(`${TOMORROW}T${start}:00-03:00`),
  endsAt: new Date(`${TOMORROW}T${end}:00-03:00`),
})

describe("getFreeTimes", () => {
  it("offers every 30 minutes from 08:00 to 18:00 (BR-01)", () => {
    const times = getFreeTimes(request)
    expect(times).toHaveLength(21)
    expect(times.slice(0, 2)).toEqual(["08:00", "08:30"])
    expect(times.at(-1)).toBe("18:00")
  })

  it("follows the opening hours of each weekday (BR-01)", () => {
    const openingHours = [
      { weekday: 6, opensAtMinutes: 9 * 60, closesAtMinutes: 10 * 60 },
    ]
    expect(getFreeTimes({ ...request, openingHours })).toEqual([
      "09:00",
      "09:30",
    ])
    expect(getFreeTimes({ ...request, openingHours, day: TODAY })).toEqual([])
  })

  it("hides the times that have passed today (BR-03)", () => {
    expect(getFreeTimes({ ...request, day: TODAY })[0]).toBe("13:30")
  })

  it("hides the busy times (BR-04)", () => {
    const times = getFreeTimes({
      ...request,
      busyPeriods: [busy("ana", "09:00", "09:30")],
    })
    expect(times).not.toContain("09:00")
    expect(times).toHaveLength(20)
  })

  it("needs the whole duration to be free (BR-04)", () => {
    const times = getFreeTimes({
      ...request,
      durationInMinutes: 60,
      busyPeriods: [busy("ana", "10:00", "10:30")],
    })
    expect(times.slice(0, 5)).toEqual([
      "08:00",
      "08:30",
      "09:00",
      "10:30",
      "11:00",
    ])
    expect(times.at(-1)).toBe("17:30")
  })

  it("offers a time while one professional is free (BR-04)", () => {
    const shop = { ...request, professionalIds: ["ana", "bruno"] }
    const ana = busy("ana", "09:00", "09:30")
    const bruno = busy("bruno", "09:00", "09:30")
    expect(getFreeTimes({ ...shop, busyPeriods: [ana] })).toContain("09:00")
    expect(getFreeTimes({ ...shop, busyPeriods: [ana, bruno] })).not.toContain(
      "09:00",
    )
  })

  it("offers nothing without a professional", () => {
    expect(getFreeTimes({ ...request, professionalIds: [] })).toEqual([])
  })
})

describe("getNextOpenDay", () => {
  it.each([
    ["today while there are times left", "2027-01-15T13:10:00-03:00", TODAY],
    ["tomorrow after the last time", "2027-01-15T18:01:00-03:00", TOMORROW],
    ["the next year", "2026-12-31T23:59:00-03:00", "2027-01-01"],
  ])("is %s", (_, now, day) => {
    expect(getNextOpenDay([schedule], new Date(now))).toBe(day)
  })
})

describe("parseTime", () => {
  it.each(["08:00", "15:30", "18:00"])("accepts %s", (time) => {
    expect(parseTime(time)).toBe(time)
  })

  it.each(["24:00", "15:15", "8:00", "", undefined, ["15:30"]])(
    "refuses %s",
    (value) => {
      expect(parseTime(value)).toBeUndefined()
    },
  )
})

describe("toStartDate", () => {
  it("places the time on the chosen day of the shop (BR-02)", () => {
    expect(toStartDate(TOMORROW, "15:30")).toEqual(
      new Date("2027-01-16T15:30:00-03:00"),
    )
  })
})
