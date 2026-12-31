import { describe, expect, it } from "vitest"
import { addDays, getShopDay, getWeekday, isDay, toShopDate } from "./shop-time"

describe("shop time (BR-02)", () => {
  it("places the time in São Paulo, whatever the device time zone", () => {
    expect(toShopDate("2027-01-15", 14 * 60).toISOString()).toBe(
      "2027-01-15T17:00:00.000Z",
    )
  })

  it("respects a past daylight saving time", () => {
    expect(toShopDate("2018-12-15", 14 * 60).toISOString()).toBe(
      "2018-12-15T16:00:00.000Z",
    )
  })

  it("reads the day in São Paulo", () => {
    expect(getShopDay(new Date("2027-01-01T02:59:00Z"))).toBe("2026-12-31")
    expect(getShopDay(new Date("2027-01-01T03:00:00Z"))).toBe("2027-01-01")
  })

  it("moves between days and finds the weekday", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(getWeekday("2027-01-01")).toBe(5)
  })

  it.each([
    ["2027-02-28", true],
    ["2027-02-30", false],
    ["2027-13-01", false],
    ["27-1-1", false],
  ])("checks the day %s", (day, expected) => {
    expect(isDay(day)).toBe(expected)
  })
})
