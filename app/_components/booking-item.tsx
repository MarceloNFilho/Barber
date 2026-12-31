"use client"

import type { Prisma } from "@/generated/prisma/client"
import { isFuture } from "date-fns"
import { ChevronRight } from "lucide-react"
import {
  ComponentPropsWithoutRef,
  forwardRef,
  MouseEvent,
  useRef,
  useState,
} from "react"
import { toast } from "sonner"
import { deleteBooking } from "../_actions/delete-booking"
import { downloadCalendarFile } from "../_helpers/calendar-file"
import { cn } from "../_lib/utils"
import { useBooking } from "../_providers/booking"
import { BookingTicket } from "./booking-ticket"
import { BookingSummary } from "./booking-summary"
import { LocalDate } from "./local-date"
import { PhoneItem } from "./phone-item"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog"
import { Badge } from "./ui/badge"
import { Button, buttonVariants } from "./ui/button"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet"

type BookingWithService = Prisma.BookingGetPayload<{
  include: {
    service: {
      include: {
        barbershop: true
      }
    }
  }
}>

interface BookingItemProps {
  booking: BookingWithService
  /**
   * "next" é a placa de bronze do próximo horário; use uma por tela.
   * "button" é só o botão, para quando a tela já mostra o horário.
   */
  variant?: "next" | "row" | "button"
}

interface BookingButtonProps extends ComponentPropsWithoutRef<"button"> {
  booking: BookingWithService
}

const NextBookingButton = forwardRef<HTMLButtonElement, BookingButtonProps>(
  ({ booking, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className="group block w-full rounded-lg"
      {...props}
    >
      <BookingTicket
        date={booking.date}
        service={booking.service}
        barbershop={booking.service.barbershop}
        action={
          <span className="flex items-center gap-1">
            Ver detalhes
            <ChevronRight
              size={20}
              strokeWidth={1.75}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </span>
        }
      />
    </button>
  ),
)
NextBookingButton.displayName = "NextBookingButton"

const BookingRowButton = forwardRef<
  HTMLButtonElement,
  BookingButtonProps & { isConfirmed: boolean }
>(({ booking, isConfirmed, ...props }, ref) => (
  <button
    ref={ref}
    id={`reserva-${booking.id}`}
    type="button"
    className="group flex w-full items-center gap-5 rounded-md py-4 text-left"
    {...props}
  >
    <span
      className={cn(
        "flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-md bg-secondary transition-colors group-hover:bg-accent",
        !isConfirmed && "text-muted-foreground",
      )}
    >
      <span className="type-numeral text-2xl">
        <LocalDate value={booking.date} format="day" />
      </span>
      <span className="mt-1 text-[0.8125rem] leading-none">
        <LocalDate value={booking.date} format="month" />
      </span>
    </span>
    <span className="min-w-0 flex-1">
      <span className="type-item block">{booking.service.name}</span>
      <span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted-foreground">
        {booking.service.barbershop.name}
      </span>
    </span>
    <span
      className={cn(
        "type-item tabular-nums",
        !isConfirmed && "text-muted-foreground",
      )}
    >
      <LocalDate value={booking.date} format="time" />
    </span>
    <ChevronRight
      size={20}
      strokeWidth={1.5}
      className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
    />
  </button>
))
BookingRowButton.displayName = "BookingRowButton"

export function BookingItem({ booking, variant = "row" }: BookingItemProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [isAlertOpen, setIsAlertOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const { startBooking } = useBooking()
  const shouldBookAgain = useRef(false)
  const {
    service: { barbershop },
  } = booking
  const isConfirmed = isFuture(booking.date)

  function handleBookAgainClick() {
    shouldBookAgain.current = true
    setIsSheetOpen(false)
  }

  // Só abre a janela de reserva depois que esta fechar e devolver o foco.
  function handleCloseAutoFocus() {
    if (!shouldBookAgain.current) return
    shouldBookAgain.current = false
    const { id, name, price } = booking.service
    setTimeout(() =>
      startBooking({
        service: { id, name, price: String(price) },
        barbershop: {
          id: barbershop.id,
          name: barbershop.name,
          address: barbershop.address,
        },
      }),
    )
  }

  async function handleCancelBooking(event: MouseEvent) {
    // Mantém a pergunta aberta até o servidor responder.
    event.preventDefault()
    setIsCancelling(true)
    try {
      await deleteBooking(booking.id)
      setIsAlertOpen(false)
      setIsSheetOpen(false)
      toast.success("Reserva cancelada")
    } catch (error) {
      console.error(error)
      toast.error("Não foi possível cancelar. Tente novamente.")
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetTrigger asChild>
        {variant === "next" ? (
          <NextBookingButton booking={booking} />
        ) : variant === "button" ? (
          <Button size="lg">Ver detalhes</Button>
        ) : (
          <BookingRowButton booking={booking} isConfirmed={isConfirmed} />
        )}
      </SheetTrigger>

      <SheetContent onCloseAutoFocus={handleCloseAutoFocus}>
        <SheetHeader>
          <SheetTitle>Detalhes da reserva</SheetTitle>
          <SheetDescription className="sr-only">
            {booking.service.name} em {barbershop.name}
          </SheetDescription>
        </SheetHeader>

        <SheetBody>
          <Badge variant={isConfirmed ? "default" : "secondary"}>
            {isConfirmed ? "Confirmado" : "Finalizado"}
          </Badge>

          <div className="mt-3">
            <BookingSummary
              barbershop={barbershop}
              service={booking.service}
              selectedDate={booking.date}
            />
          </div>

          {isConfirmed && (
            <Button
              variant="outline"
              className="mt-4 w-full"
              onClick={() =>
                downloadCalendarFile({
                  service: booking.service,
                  barbershop,
                  date: new Date(booking.date),
                })
              }
            >
              Salvar no meu calendário
            </Button>
          )}

          <h3 className="type-item mb-2 mt-8">Contato</h3>
          {barbershop.phones.map((phone, index) => (
            <PhoneItem key={index} phone={phone} />
          ))}
        </SheetBody>

        <SheetFooter className="flex gap-3">
          <SheetClose asChild>
            <Button variant="outline" size="lg" className="flex-1">
              Voltar
            </Button>
          </SheetClose>
          {!isConfirmed && (
            <Button size="lg" className="flex-1" onClick={handleBookAgainClick}>
              Reservar de novo
            </Button>
          )}
          {isConfirmed && (
            <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="lg"
                  className="flex-1 text-destructive"
                >
                  Cancelar reserva
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancelar esta reserva?</AlertDialogTitle>
                  <AlertDialogDescription>
                    O horário volta a ficar livre para outros clientes. Isso não
                    pode ser desfeito.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="px-3" disabled={isCancelling}>
                    Manter reserva
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className={cn(
                      buttonVariants({ variant: "destructive" }),
                      "px-3",
                    )}
                    onClick={handleCancelBooking}
                    disabled={isCancelling}
                  >
                    {isCancelling ? "Cancelando..." : "Cancelar reserva"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
