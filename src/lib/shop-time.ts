export const SHOP_TIME_ZONE = "America/Sao_Paulo"

const MINUTE_IN_MS = 60 * 1000
const DAY_IN_MS = 24 * 60 * MINUTE_IN_MS
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const clock = new Intl.DateTimeFormat("en-CA", {
  timeZone: SHOP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
})

const toUtcDay = (day: string) => Date.parse(`${day}T00:00:00Z`)
const toDay = (timestamp: number) =>
  new Date(timestamp).toISOString().slice(0, 10)

function readClock(date: Date) {
  const parts = Object.fromEntries(
    clock.formatToParts(date).map(({ type, value }) => [type, value]),
  )
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}:${parts.second}`,
  }
}

function getOffset(timestamp: number) {
  const { day, time } = readClock(new Date(timestamp))
  return Date.parse(`${day}T${time}Z`) - timestamp
}

export const getShopDay = (date: Date) => readClock(date).day

export const addDays = (day: string, amount: number) =>
  toDay(toUtcDay(day) + amount * DAY_IN_MS)

export const getWeekday = (day: string) => new Date(toUtcDay(day)).getUTCDay()

export function isDay(value: string) {
  if (!DAY_PATTERN.test(value)) return false
  const timestamp = toUtcDay(value)
  return !Number.isNaN(timestamp) && toDay(timestamp) === value
}

export function toShopDate(day: string, minutes: number) {
  const wallClock = toUtcDay(day) + minutes * MINUTE_IN_MS
  const estimate = wallClock - getOffset(wallClock)
  return new Date(wallClock - getOffset(estimate))
}
