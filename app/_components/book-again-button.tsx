"use client"

import { useBooking } from "../_providers/booking"
import { BookingRequest } from "./booking-sheet"
import { Button } from "./ui/button"

export function BookAgainButton({ service, barbershop }: BookingRequest) {
  const { startBooking } = useBooking()

  return (
    <Button
      size="lg"
      id={`repetir-${service.id}`}
      onClick={() => startBooking({ service, barbershop })}
    >
      Reservar de novo
    </Button>
  )
}
