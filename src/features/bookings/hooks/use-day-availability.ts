import { endOfDay } from "date-fns"
import { useCallback, useEffect, useState } from "react"
import { getBusyDatesByShop } from "../actions"
import { useBooking } from "../components/booking-provider"
import { getFreeTimes, getNextOpenDay } from "../domain/time-slots"

interface DayAvailability {
  day: Date
  busyByShop: Record<string, Date[]>
}

export type LoadedDay = Date | "loading" | "unavailable"

export function useDayAvailability() {
  const { bookingCount } = useBooking()
  const [availability, setAvailability] = useState<
    DayAvailability | "loading" | "unavailable"
  >("loading")

  useEffect(() => {
    let isCurrent = true
    const day = getNextOpenDay()

    getBusyDatesByShop({ from: day, to: endOfDay(day) })
      .then((busyByShop) => {
        if (isCurrent) setAvailability({ day, busyByShop })
      })
      .catch((error) => {
        console.error(error)
        if (isCurrent) setAvailability("unavailable")
      })

    return () => {
      isCurrent = false
    }
  }, [bookingCount])

  const getShopFreeTimes = useCallback(
    (barbershopId: string) => {
      if (typeof availability === "string") return []
      const { day, busyByShop } = availability
      return getFreeTimes(day, busyByShop[barbershopId] ?? [])
    },
    [availability],
  )

  const day: LoadedDay =
    typeof availability === "string" ? availability : availability.day

  return { day, getShopFreeTimes }
}
