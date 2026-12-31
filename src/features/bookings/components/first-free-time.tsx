"use client"

import { getOpenDayLabel } from "../domain/time-slots"
import { useDayAvailability } from "../hooks/use-day-availability"

export function FirstFreeTime({ barbershopId }: { barbershopId: string }) {
  const { day, getShopFreeTimes } = useDayAvailability()

  if (day === "loading") {
    return (
      <span className="block h-5 w-32 rounded-md bg-secondary motion-safe:animate-pulse" />
    )
  }
  if (day === "unavailable") return null

  const dayLabel = getOpenDayLabel(day)
  const [time] = getShopFreeTimes(barbershopId)
  if (!time) return <>Sem horários {dayLabel}</>

  return (
    <span className="text-foreground">
      Livre {dayLabel} às <span className="tabular-nums">{time}</span>
    </span>
  )
}
