import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getFreeTimes, getNextOpenDay, parseTime, setTime } from "./time-slots"

const TODAY = new Date(2027, 0, 15)
const TOMORROW = new Date(2027, 0, 16)

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 0, 15, 13, 10) })
})
afterEach(() => {
  vi.useRealTimers()
})

describe("getFreeTimes", () => {
  it("offers every 30 minutes from 08:00 to 18:00 (BR-01)", () => {
    const times = getFreeTimes(TOMORROW, [])
    expect(times).toHaveLength(21)
    expect(times.slice(0, 2)).toEqual(["08:00", "08:30"])
    expect(times.at(-1)).toBe("18:00")
  })

  it("hides the times that have passed today (BR-03)", () => {
    expect(getFreeTimes(TODAY, [])[0]).toBe("13:30")
  })

  it("hides the busy times (BR-04)", () => {
    const times = getFreeTimes(TOMORROW, [new Date(2027, 0, 16, 9, 0)])
    expect(times).not.toContain("09:00")
    expect(times).toHaveLength(20)
  })

  it("ignores busy times of another day", () => {
    expect(getFreeTimes(TOMORROW, [new Date(2027, 0, 17, 9, 0)])).toContain(
      "09:00",
    )
  })
})

describe("getNextOpenDay", () => {
  it("is today while there are times left", () => {
    expect(getNextOpenDay()).toEqual(TODAY)
  })

  it("is tomorrow after the last time", () => {
    vi.setSystemTime(new Date(2027, 0, 15, 18, 1))
    expect(getNextOpenDay()).toEqual(TOMORROW)
  })

  it("crosses the year", () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59))
    expect(getNextOpenDay()).toEqual(new Date(2027, 0, 1))
  })
})

describe("parseTime", () => {
  it.each(["08:00", "15:30", "18:00"])("accepts %s", (time) => {
    expect(parseTime(time)).toBe(time)
  })

  it.each(["07:30", "15:15", "18:30", "", undefined, ["15:30"]])(
    "refuses %s",
    (value) => {
      expect(parseTime(value)).toBeUndefined()
    },
  )
})

describe("setTime", () => {
  it("places the time on the chosen day", () => {
    expect(setTime(TOMORROW, "15:30")).toEqual(new Date(2027, 0, 16, 15, 30))
  })
})
