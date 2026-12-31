import type { z } from "zod"
import {
  dayAvailabilitySchema,
  serviceAvailabilitySchema,
} from "./domain/availability"

export const DAY_AVAILABILITY_URL = "/api/availability"

async function getJson<Schema extends z.ZodType>(
  url: string,
  schema: Schema,
  signal: AbortSignal,
): Promise<z.output<Schema>> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return schema.parse(await response.json())
}

export const fetchDayAvailability = (signal: AbortSignal) =>
  getJson(DAY_AVAILABILITY_URL, dayAvailabilitySchema, signal)

export function fetchServiceAvailability(
  serviceId: string,
  day: string | undefined,
  signal: AbortSignal,
) {
  const url = `${DAY_AVAILABILITY_URL}/${encodeURIComponent(serviceId)}`
  return getJson(
    day ? `${url}?day=${day}` : url,
    serviceAvailabilitySchema,
    signal,
  )
}
