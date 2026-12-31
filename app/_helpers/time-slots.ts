import { addDays, isPast, set, startOfDay } from "date-fns"
import { TIME_LIST } from "../_constants/time-list"

/** Horário escolhido na lista, levado pela URL até a reserva. */
export const TIME_PARAM = "hora"

export function parseTime(value: unknown) {
  return TIME_LIST.find((time) => time === value)
}

export function setTime(day: Date, time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return set(day, { hours, minutes, seconds: 0, milliseconds: 0 })
}

export function getFreeTimes(day: Date, bookedDates: Date[]) {
  const booked = new Set(bookedDates.map((date) => date.getTime()))

  return TIME_LIST.filter((time) => {
    const date = setTime(day, time)
    return !isPast(date) && !booked.has(date.getTime())
  })
}

// Hoje, enquanto ainda houver expediente; depois disso, amanhã.
export function getNextOpenDay() {
  const today = startOfDay(new Date())
  return getFreeTimes(today, []).length > 0 ? today : addDays(today, 1)
}
