"use client"

import type { BookingRequest } from "../domain/types"
import { useBooking } from "./booking-provider"
import { Button } from "@/components/ui/button"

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
