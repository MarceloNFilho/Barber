import { z } from "zod"
import type { BookingRequest } from "./types"

const STORAGE_KEY = "lozzato:reserva-pendente"
const MAX_AGE_IN_MS = 15 * 60 * 1000

const pendingSchema = z.object({
  savedAt: z.number(),
  request: z.object({
    service: z.object({
      id: z.string(),
      name: z.string(),
      price: z.coerce.number(),
    }),
    barbershop: z.object({
      id: z.string(),
      name: z.string(),
      address: z.string(),
    }),
    time: z.string().optional(),
  }),
})

type Storage = Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem">

export function savePendingRequest(storage: Storage, request: BookingRequest) {
  const pending = { request, savedAt: Date.now() }
  storage.setItem(STORAGE_KEY, JSON.stringify(pending))
}

export function readPendingRequest(storage: Storage): BookingRequest | null {
  const pending = storage.getItem(STORAGE_KEY)
  if (!pending) return null

  const { request, savedAt } = pendingSchema.parse(JSON.parse(pending))
  return Date.now() - savedAt < MAX_AGE_IN_MS ? request : null
}

export function clearPendingRequest(storage: Storage) {
  storage.removeItem(STORAGE_KEY)
}
