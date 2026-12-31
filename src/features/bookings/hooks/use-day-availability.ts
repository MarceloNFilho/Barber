import { useEffect, useState } from "react"
import { fetchDayAvailability } from "../api"
import { useBooking } from "../components/booking-provider"
import type { DayAvailability } from "../domain/availability"
import { USUAL_TIMES } from "../domain/time-slots"

export type DayStatus = "loading" | "unavailable" | "ready"

export function useDayAvailability() {
  const { bookingCount } = useBooking()
  const [availability, setAvailability] = useState<
    DayAvailability | "loading" | "unavailable"
  >("loading")

  useEffect(() => {
    const controller = new AbortController()

    fetchDayAvailability(controller.signal)
      .then(setAvailability)
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error(error)
        setAvailability("unavailable")
      })

    return () => controller.abort()
  }, [bookingCount])

  const loaded = typeof availability === "string" ? undefined : availability
  const status: DayStatus =
    typeof availability === "string" ? availability : "ready"

  return {
    status,
    dayLabel: loaded?.dayLabel,
    timeline: loaded?.timeline ?? USUAL_TIMES,
    openTimes: loaded?.openTimes ?? [],
    getShopFreeTimes: (barbershopId: string) =>
      loaded?.freeTimesByShop[barbershopId] ?? [],
  }
}
