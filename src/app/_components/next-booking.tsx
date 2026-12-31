import { LocalDate } from "@/components/ui/local-date"
import { type Booking, BookingItem, Countdown } from "@/features/bookings"
import Link from "next/link"

interface NextBookingProps {
  booking: Booking
  bookingCount: number
}

export function NextBooking({ booking, bookingCount }: NextBookingProps) {
  return (
    <>
      <div className="mt-6 flex items-center gap-5 lg:mt-8 lg:gap-7">
        <p className="type-hour shrink-0 text-[3.75rem] text-primary lg:text-[5.5rem]">
          <LocalDate value={booking.date} format="time" />
        </p>
        <div className="max-w-[30ch] min-w-0 leading-snug">
          <p className="type-item">
            <span className="inline-block first-letter:uppercase">
              <LocalDate value={booking.date} format="relative" />
            </span>
          </p>
          <p className="mt-0.5 text-foreground/80">
            {booking.service.name} em {booking.barbershop.name}
          </p>
          <p className="mt-0.5 text-foreground/80">
            <Countdown date={booking.date} />
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 lg:mt-8">
        <BookingItem variant="button" booking={booking} />
        {bookingCount > 1 && (
          <Link
            href="/bookings"
            className="flex min-h-11 items-center font-medium underline decoration-foreground/40 underline-offset-[6px] hover:decoration-foreground"
          >
            Ver os {bookingCount} agendamentos
          </Link>
        )}
      </div>
    </>
  )
}
