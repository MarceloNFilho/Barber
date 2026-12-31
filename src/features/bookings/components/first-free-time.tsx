"use client"

import { useDayAvailability } from "../hooks/use-day-availability"

export function FirstFreeTime({ barbershopId }: { barbershopId: string }) {
  const { status, dayLabel, getShopFreeTimes } = useDayAvailability()

  if (status === "loading") {
    return (
      <span className="block h-5 w-32 rounded-md bg-secondary motion-safe:animate-pulse" />
    )
  }
  if (status === "unavailable") return null

  const [time] = getShopFreeTimes(barbershopId)
  if (!time) return <>Sem horários {dayLabel}</>

  return (
    <span className="text-foreground">
      Livre {dayLabel} às <span className="tabular-nums">{time}</span>
    </span>
  )
}
