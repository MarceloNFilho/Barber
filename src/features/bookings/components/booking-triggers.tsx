import { LocalDate } from "@/components/ui/local-date"
import { cn } from "@/lib/utils"
import { ChevronRight } from "lucide-react"
import type { ComponentProps } from "react"
import type { Booking } from "../domain/types"
import { BookingTicket } from "./booking-ticket"

interface BookingTriggerProps extends ComponentProps<"button"> {
  booking: Booking
}

export function NextBookingTrigger({ booking, ...props }: BookingTriggerProps) {
  return (
    <button type="button" className="group block w-full rounded-lg" {...props}>
      <BookingTicket
        date={booking.date}
        service={booking.service}
        barbershop={booking.barbershop}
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
  )
}

export function BookingRowTrigger({
  booking,
  isConfirmed,
  ...props
}: BookingTriggerProps & { isConfirmed: boolean }) {
  return (
    <button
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
          {booking.barbershop.name}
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
  )
}
