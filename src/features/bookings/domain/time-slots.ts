import { addDays, isPast, isToday, set, startOfDay } from "date-fns"

export const TIME_PARAM = "hora"

const SLOT_IN_MINUTES = 30
export const SLOT_IN_MS = SLOT_IN_MINUTES * 60 * 1000

const FIRST_SLOT_IN_MINUTES = 8 * 60
const LAST_SLOT_IN_MINUTES = 18 * 60

function formatMinutes(minutes: number) {
  const parts = [Math.floor(minutes / 60), minutes % 60]
  return parts.map((part) => String(part).padStart(2, "0")).join(":")
}

export const TIME_LIST = Array.from(
  {
    length:
      (LAST_SLOT_IN_MINUTES - FIRST_SLOT_IN_MINUTES) / SLOT_IN_MINUTES + 1,
  },
  (_, index) => formatMinutes(FIRST_SLOT_IN_MINUTES + index * SLOT_IN_MINUTES),
)

export function parseTime(value: unknown) {
  return TIME_LIST.find((time) => time === value)
}

export function setTime(day: Date, time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return set(day, { hours, minutes, seconds: 0, milliseconds: 0 })
}

export function isSlotStart(date: Date) {
  return date.getTime() % SLOT_IN_MS === 0
}

export function getFreeTimes(day: Date, busyDates: Date[]) {
  const busy = new Set(busyDates.map((date) => date.getTime()))

  return TIME_LIST.filter((time) => {
    const date = setTime(day, time)
    return !isPast(date) && !busy.has(date.getTime())
  })
}

export function getNextOpenDay() {
  const today = startOfDay(new Date())
  return getFreeTimes(today, []).length > 0 ? today : addDays(today, 1)
}

export function getOpenDayLabel(day: Date) {
  return isToday(day) ? "hoje" : "amanhã"
}
