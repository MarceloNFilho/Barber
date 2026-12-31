import { z } from "zod"

export const dayAvailabilitySchema = z.object({
  day: z.string(),
  dayLabel: z.string(),
  timeline: z.array(z.string()),
  openTimes: z.array(z.string()),
  freeTimesByShop: z.record(z.string(), z.array(z.string())),
})

export const serviceAvailabilitySchema = z.object({
  day: z.string(),
  freeTimes: z.array(z.string()),
})

export type DayAvailability = z.infer<typeof dayAvailabilitySchema>
export type ServiceAvailability = z.infer<typeof serviceAvailabilitySchema>
