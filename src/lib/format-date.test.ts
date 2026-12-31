import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { formatDate } from "./format-date"

const SAO_PAULO = "America/Sao_Paulo"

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
    expect(formatDate(value, "relative", SAO_PAULO)).toBe(label)
  })

  it("shows the time in the requested time zone (BR-02)", () => {
    const value = "2027-01-02T14:00:00-03:00"
    expect(formatDate(value, "time", SAO_PAULO)).toBe("14:00")
    expect(formatDate(value, "time", "America/Manaus")).toBe("13:00")
  })

  it("removes the dot of the short month", () => {
    expect(formatDate("2027-01-02T14:00:00-03:00", "month", SAO_PAULO)).toBe(
      "jan",
    )
  })
})
