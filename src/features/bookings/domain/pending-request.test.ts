import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  clearPendingRequest,
  readPendingRequest,
  savePendingRequest,
} from "./pending-request"

const request = {
  service: { id: "s1", name: "Barba", price: 40 },
  barbershop: { id: "b1", name: "Navalha", address: "Rua A, 10" },
  time: "15:30",
}

function createStorage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe("pending request (BR-09)", () => {
  it("is kept for 15 minutes", () => {
    const storage = createStorage()
    savePendingRequest(storage, request)

    vi.advanceTimersByTime(14 * 60 * 1000)
    expect(readPendingRequest(storage)).toEqual(request)

    vi.advanceTimersByTime(60 * 1000)
    expect(readPendingRequest(storage)).toBeNull()
  })

  it("is forgotten when cleared", () => {
    const storage = createStorage()
    savePendingRequest(storage, request)
    clearPendingRequest(storage)
    expect(readPendingRequest(storage)).toBeNull()
  })
})
