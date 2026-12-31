"use client"

import { SheetContent } from "@/components/ui/sheet"
import { useState } from "react"
import type { BookingRequest } from "../domain/types"
import { BookingConfirmation } from "./booking-confirmation"
import { type BookedPeriod, BookingForm } from "./booking-form"

interface BookingSheetProps {
  request: BookingRequest
  onBooked: () => void
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

function BookingSteps({
  request,
  onBooked,
  onClose,
}: Omit<BookingSheetProps, "onCloseAutoFocus">) {
  const [period, setPeriod] = useState<BookedPeriod>()

  if (period) {
    return (
      <BookingConfirmation
        request={request}
        date={period.startsAt}
        endsAt={period.endsAt}
        onClose={onClose}
      />
    )
  }

  return (
    <BookingForm
      request={request}
      onBooked={(bookedPeriod) => {
        setPeriod(bookedPeriod)
        onBooked()
      }}
    />
  )
}

export function BookingSheet({
  onCloseAutoFocus,
  ...props
}: BookingSheetProps) {
  return (
    <SheetContent onCloseAutoFocus={onCloseAutoFocus}>
      <BookingSteps {...props} />
    </SheetContent>
  )
}
