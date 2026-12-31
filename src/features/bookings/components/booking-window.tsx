"use client"

import { Sheet } from "@/components/ui/sheet"
import { useEffect, useState } from "react"
import {
  clearPendingRequest,
  readPendingRequest,
} from "../domain/pending-request"
import type { BookingRequest } from "../domain/types"
import { BookingSheet } from "./booking-sheet"

interface BookingWindowProps {
  request: BookingRequest | undefined
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onBooked: () => void
  onCloseAutoFocus: (event: Event) => void
}

function readRestoredRequest() {
  try {
    return readPendingRequest(sessionStorage) ?? undefined
  } catch (error) {
    console.error(error)
    return undefined
  }
}

function forgetPendingRequest() {
  try {
    clearPendingRequest(sessionStorage)
  } catch (error) {
    console.error(error)
  }
}

export function BookingWindow({
  request,
  isOpen,
  onOpenChange,
  onBooked,
  onCloseAutoFocus,
}: BookingWindowProps) {
  const [restoredRequest] = useState(readRestoredRequest)
  const [isRestoredOpen, setIsRestoredOpen] = useState(
    restoredRequest !== undefined,
  )
  const activeRequest = request ?? restoredRequest

  useEffect(forgetPendingRequest, [])

  function handleOpenChange(nextIsOpen: boolean) {
    setIsRestoredOpen(false)
    onOpenChange(nextIsOpen)
  }

  return (
    <Sheet open={isOpen || isRestoredOpen} onOpenChange={handleOpenChange}>
      {activeRequest && (
        <BookingSheet
          request={activeRequest}
          onBooked={onBooked}
          onClose={() => handleOpenChange(false)}
          onCloseAutoFocus={onCloseAutoFocus}
        />
      )}
    </Sheet>
  )
}
