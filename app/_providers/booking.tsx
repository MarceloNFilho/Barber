"use client"

import { useSession } from "next-auth/react"
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { BookingRequest, BookingSheet } from "../_components/booking-sheet"
import { SignInDialog } from "../_components/sign-in-dialog"
import { Dialog } from "../_components/ui/dialog"
import { Sheet } from "../_components/ui/sheet"

const PENDING_KEY = "lozzato:reserva-pendente"
const PENDING_MAX_AGE_IN_MS = 15 * 60 * 1000

interface BookingContextValue {
  startBooking: (request: BookingRequest) => void
  /** Muda a cada reserva criada; quem mostra horários livres recarrega. */
  bookingCount: number
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function useBooking() {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error("useBooking precisa estar dentro de BookingProvider.")
  }
  return context
}

// O login sai do site e volta. A escolha fica guardada na aba para o cliente
// não ter de refazê-la.
function savePendingRequest(request: BookingRequest) {
  try {
    const pending = JSON.stringify({ request, savedAt: Date.now() })
    sessionStorage.setItem(PENDING_KEY, pending)
  } catch {
    // Sem armazenamento, o cliente só precisa escolher de novo.
  }
}

function takePendingRequest(): BookingRequest | null {
  try {
    const pending = sessionStorage.getItem(PENDING_KEY)
    if (!pending) return null
    sessionStorage.removeItem(PENDING_KEY)

    const { request, savedAt } = JSON.parse(pending)
    return Date.now() - savedAt < PENDING_MAX_AGE_IN_MS ? request : null
  } catch {
    return null
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const { status } = useSession()
  const [request, setRequest] = useState<BookingRequest | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [isSignInOpen, setIsSignInOpen] = useState(false)
  const [queuedRequest, setQueuedRequest] = useState<BookingRequest | null>(
    null,
  )
  const [bookingCount, setBookingCount] = useState(0)
  const triggerRef = useRef<HTMLElement | null>(null)

  const startBooking = useCallback(
    (nextRequest: BookingRequest) => {
      triggerRef.current = document.activeElement as HTMLElement | null

      // A sessão ainda está carregando: decide assim que ela chegar.
      if (status === "loading") {
        setQueuedRequest(nextRequest)
        return
      }
      if (status === "authenticated") {
        setRequest(nextRequest)
        setIsSheetOpen(true)
        return
      }
      savePendingRequest(nextRequest)
      setIsSignInOpen(true)
    },
    [status],
  )

  useEffect(() => {
    if (status === "loading" || !queuedRequest) return
    setQueuedRequest(null)
    startBooking(queuedRequest)
  }, [status, queuedRequest, startBooking])

  useEffect(() => {
    if (status !== "authenticated") return
    const pendingRequest = takePendingRequest()
    if (!pendingRequest) return
    setRequest(pendingRequest)
    setIsSheetOpen(true)
  }, [status])

  function handleSignInOpenChange(isOpen: boolean) {
    setIsSignInOpen(isOpen)
    if (!isOpen) takePendingRequest()
  }

  // As janelas não têm gatilho próprio, então o foco volta por aqui.
  function handleCloseAutoFocus(event: Event) {
    event.preventDefault()
    const trigger = triggerRef.current
    if (!trigger) return
    // Depois de reservar, a página é remontada e o botão original deixa de
    // existir; o novo tem o mesmo id.
    const target = trigger.isConnected
      ? trigger
      : document.getElementById(trigger.id)
    target?.focus()
  }

  const value = useMemo(
    () => ({ startBooking, bookingCount }),
    [startBooking, bookingCount],
  )

  return (
    <BookingContext.Provider value={value}>
      {children}

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        {request && (
          <BookingSheet
            request={request}
            onBooked={() => setBookingCount((count) => count + 1)}
            onClose={() => setIsSheetOpen(false)}
            onCloseAutoFocus={handleCloseAutoFocus}
          />
        )}
      </Sheet>

      <Dialog open={isSignInOpen} onOpenChange={handleSignInOpenChange}>
        <SignInDialog onCloseAutoFocus={handleCloseAutoFocus} />
      </Dialog>
    </BookingContext.Provider>
  )
}
