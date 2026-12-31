"use client"

import { Dialog } from "@/components/ui/dialog"
import { SignInDialog, useAccount } from "@/features/account"
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react"
import { savePendingRequest } from "../domain/pending-request"
import type { BookingRequest } from "../domain/types"
import { BookingWindow } from "./booking-window"

interface BookingContextValue {
  startBooking: (request: BookingRequest) => void
  bookingCount: number
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function useBooking() {
  const context = useContext(BookingContext)
  if (!context) throw new Error("useBooking needs a BookingProvider")
  return context
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const { status } = useAccount()
  const [request, setRequest] = useState<BookingRequest>()
  const [isOpen, setIsOpen] = useState(false)
  const [bookingCount, setBookingCount] = useState(0)
  const triggerRef = useRef<Element>(null)

  const startBooking = useCallback((nextRequest: BookingRequest) => {
    triggerRef.current = document.activeElement
    setRequest(nextRequest)
    setIsOpen(true)
  }, [])

  function handleBeforeSignIn() {
    if (!request) return
    try {
      savePendingRequest(sessionStorage, request)
    } catch (error) {
      console.error(error)
    }
  }

  function handleCloseAutoFocus(event: Event) {
    event.preventDefault()
    const trigger = triggerRef.current
    if (!trigger) return
    const target = trigger.isConnected
      ? trigger
      : document.getElementById(trigger.id)
    if (target instanceof HTMLElement) target.focus()
  }

  const value = useMemo(
    () => ({ startBooking, bookingCount }),
    [startBooking, bookingCount],
  )

  return (
    <BookingContext.Provider value={value}>
      {children}

      {status === "authenticated" && (
        <BookingWindow
          request={request}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          onBooked={() => setBookingCount((count) => count + 1)}
          onCloseAutoFocus={handleCloseAutoFocus}
        />
      )}

      <Dialog
        open={isOpen && status === "unauthenticated"}
        onOpenChange={setIsOpen}
      >
        <SignInDialog
          onBeforeSignIn={handleBeforeSignIn}
          onCloseAutoFocus={handleCloseAutoFocus}
        />
      </Dialog>
    </BookingContext.Provider>
  )
}
