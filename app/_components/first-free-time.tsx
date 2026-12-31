"use client"

import { isToday } from "date-fns"
import { useDayAvailability } from "../_hooks/use-day-availability"

interface FirstFreeTimeLabelProps {
  /** undefined enquanto carrega; null se a consulta falhar. */
  day: Date | null | undefined
  time: string | undefined
}

/** Para o próximo dia de expediente, que é sempre hoje ou amanhã. */
export function getDayLabel(day: Date) {
  return isToday(day) ? "hoje" : "amanhã"
}

export function FirstFreeTimeLabel({ day, time }: FirstFreeTimeLabelProps) {
  if (day === undefined) {
    return (
      <span className="block h-5 w-32 rounded-md bg-secondary motion-safe:animate-pulse" />
    )
  }
  // Sem a informação, a reserva continua funcionando: melhor não dizer nada.
  if (day === null) return null

  const dayLabel = getDayLabel(day)
  if (!time) return <>Sem horários {dayLabel}</>

  return (
    <span className="text-foreground">
      Livre {dayLabel} às <span className="tabular-nums">{time}</span>
    </span>
  )
}

export function FirstFreeTime({ barbershopId }: { barbershopId: string }) {
  const { availability, getShopFreeTimes } = useDayAvailability()

  return (
    <FirstFreeTimeLabel
      day={availability && availability.day}
      time={getShopFreeTimes(barbershopId)[0]}
    />
  )
}
