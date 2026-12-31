import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { formatDate } from "./format-date"

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-31T23:30:00-03:00") })
})
afterEach(() => {
  vi.useRealTimers()
})

describe("formatDate", () => {
  it.each([
    ["2026-12-31T23:59:00-03:00", "hoje"],
    ["2027-01-01T14:00:00-03:00", "amanhã"],
    ["2027-01-02T14:00:00-03:00", "sábado, 2 de janeiro"],
  ])("describes %s as %s", (value, label) => {
    expect(formatDate(value, "relative")).toBe(label)
  })

  it("shows the time of the shop (BR-02)", () => {
    const value = "2027-01-02T14:00:00-03:00"
    expect(formatDate(value, "time")).toBe("14:00")
  })

  it("removes the dot of the short month", () => {
    expect(formatDate("2027-01-02T14:00:00-03:00", "month")).toBe("jan")
  })
})
