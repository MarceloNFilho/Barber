"use client"

import { SheetContent } from "@/components/ui/sheet"
import { useState } from "react"
import type { BookingRequest } from "../domain/types"
import { BookingConfirmation } from "./booking-confirmation"
import { BookingForm } from "./booking-form"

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
  const [bookedDate, setBookedDate] = useState<Date>()

  if (bookedDate) {
    return (
      <BookingConfirmation
        request={request}
        date={bookedDate}
        onClose={onClose}
      />
    )
  }

  return (
    <BookingForm
      request={request}
      onBooked={(date) => {
        setBookedDate(date)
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
