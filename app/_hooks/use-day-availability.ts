"use client"

import { endOfDay } from "date-fns"
import { useCallback, useEffect, useState } from "react"
import { getDayAvailability } from "../_actions/get-day-availability"
import { getFreeTimes, getNextOpenDay } from "../_helpers/time-slots"
import { useBooking } from "../_providers/booking"

interface DayAvailability {
  day: Date
  bookedByBarbershop: Record<string, Date[]>
}

/** Horários livres de cada barbearia no próximo dia de expediente. */
export function useDayAvailability() {
  const { bookingCount } = useBooking()
  // undefined enquanto carrega; null se a consulta falhar.
  const [availability, setAvailability] = useState<DayAvailability | null>()

  useEffect(() => {
    let isCurrent = true
    const day = getNextOpenDay()

    getDayAvailability({ from: day, to: endOfDay(day) })
      .then((bookedByBarbershop) => {
        if (isCurrent) setAvailability({ day, bookedByBarbershop })
      })
      .catch((error) => {
        console.error(error)
        if (isCurrent) setAvailability(null)
      })

    return () => {
      isCurrent = false
    }
  }, [bookingCount])

  const getShopFreeTimes = useCallback(
    (barbershopId: string) => {
      if (!availability) return []
      const { day, bookedByBarbershop } = availability
      return getFreeTimes(day, bookedByBarbershop[barbershopId] ?? [])
    },
    [availability],
  )

  return { availability, getShopFreeTimes }
}
