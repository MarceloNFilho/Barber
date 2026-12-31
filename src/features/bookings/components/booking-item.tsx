"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { isFuture } from "date-fns"
import { useRef, useState } from "react"
import type { Booking } from "../domain/types"
import { BookingDetails } from "./booking-details"
import { useBooking } from "./booking-provider"
import { BookingRowTrigger, NextBookingTrigger } from "./booking-triggers"

interface BookingItemProps {
  booking: Booking
  variant?: "next" | "row" | "button"
}

export function BookingItem({ booking, variant = "row" }: BookingItemProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { startBooking } = useBooking()
  const shouldBookAgain = useRef(false)
  const isConfirmed = isFuture(booking.date)

  function handleBookAgain() {
    shouldBookAgain.current = true
    setIsOpen(false)
  }

  function handleCloseAutoFocus() {
    if (!shouldBookAgain.current) return
    shouldBookAgain.current = false
    const { service, barbershop } = booking
    setTimeout(() => startBooking({ service, barbershop }))
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {variant === "next" ? (
          <NextBookingTrigger booking={booking} />
        ) : variant === "button" ? (
          <Button size="lg">Ver detalhes</Button>
        ) : (
          <BookingRowTrigger booking={booking} isConfirmed={isConfirmed} />
        )}
      </SheetTrigger>

      <SheetContent onCloseAutoFocus={handleCloseAutoFocus}>
        <BookingDetails
          booking={booking}
          isConfirmed={isConfirmed}
          onBookAgain={handleBookAgain}
          onCancelled={() => setIsOpen(false)}
        />
      </SheetContent>
    </Sheet>
  )
}
