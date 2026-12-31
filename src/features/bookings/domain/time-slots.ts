import { addDays, getShopDay, getWeekday, toShopDate } from "@/lib/shop-time"

export const TIME_PARAM = "hora"

const SLOT_IN_MINUTES = 30
const MINUTE_IN_MS = 60 * 1000
const TIME_PATTERN = /^([01]\d|2[0-3]):[03]0$/

export interface OpenPeriod {
  weekday: number
  opensAtMinutes: number
  closesAtMinutes: number
}

export interface BusyPeriod {
  professionalId: string
  startsAt: Date
  endsAt: Date
}

interface DayRequest {
  day: string
  openingHours: OpenPeriod[]
  durationInMinutes: number
}

interface FreeTimesRequest extends DayRequest {
  professionalIds: string[]
  busyPeriods: BusyPeriod[]
  now?: Date
}

function formatMinutes(minutes: number) {
  const parts = [Math.floor(minutes / 60), minutes % 60]
  return parts.map((part) => String(part).padStart(2, "0")).join(":")
}

function toMinutes(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number)
  return hours * 60 + minutes
}

function listTimes(opensAt: number, lastStart: number) {
  const times: string[] = []
  for (let start = opensAt; start <= lastStart; start += SLOT_IN_MINUTES) {
    times.push(formatMinutes(start))
  }
  return times
}

export const USUAL_TIMES = listTimes(8 * 60, 18 * 60)

export function parseTime(value: unknown) {
  return typeof value === "string" && TIME_PATTERN.test(value)
    ? value
    : undefined
}

export const toStartDate = (day: string, time: string) =>
  toShopDate(day, toMinutes(time))

export const toEndDate = (startsAt: Date, durationInMinutes: number) =>
  new Date(startsAt.getTime() + durationInMinutes * MINUTE_IN_MS)

export function getDayTimes({
  day,
  openingHours,
  durationInMinutes,
}: DayRequest) {
  const weekday = getWeekday(day)
  return openingHours
    .filter((period) => period.weekday === weekday)
    .flatMap(({ opensAtMinutes, closesAtMinutes }) =>
      listTimes(opensAtMinutes, closesAtMinutes - durationInMinutes),
    )
}

export function getFreeTimes({
  professionalIds,
  busyPeriods,
  now = new Date(),
  ...request
}: FreeTimesRequest) {
  return getDayTimes(request).filter((time) => {
    const startsAt = toStartDate(request.day, time)
    const endsAt = toEndDate(startsAt, request.durationInMinutes)
    if (startsAt <= now) return false

    return professionalIds.some(
      (id) =>
        !busyPeriods.some(
          (busy) =>
            busy.professionalId === id &&
            busy.startsAt < endsAt &&
            busy.endsAt > startsAt,
        ),
    )
  })
}

export function getNextOpenDay(
  schedules: Omit<DayRequest, "day">[],
  now = new Date(),
) {
  const today = getShopDay(now)
  const isOpenToday = schedules.some((schedule) =>
    getDayTimes({ ...schedule, day: today }).some(
      (time) => toStartDate(today, time) > now,
    ),
  )
  return isOpenToday ? today : addDays(today, 1)
}
