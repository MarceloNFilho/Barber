import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  SheetBody,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { PhoneItem } from "@/features/barbershops"
import type { Booking } from "../domain/types"
import { BookingSummary } from "./booking-summary"
import { CancelBookingButton } from "./cancel-booking-button"
import { DownloadCalendarButton } from "./download-calendar-button"

interface BookingDetailsProps {
  booking: Booking
  isConfirmed: boolean
  onBookAgain: () => void
  onCancelled: () => void
}

export function BookingDetails({
  booking,
  isConfirmed,
  onBookAgain,
  onCancelled,
}: BookingDetailsProps) {
  const { service, barbershop, date } = booking

  return (
    <>
      <SheetHeader>
        <SheetTitle>Detalhes da reserva</SheetTitle>
        <SheetDescription className="sr-only">
          {service.name} em {barbershop.name}
        </SheetDescription>
      </SheetHeader>

      <SheetBody>
        <Badge variant={isConfirmed ? "default" : "secondary"}>
          {isConfirmed ? "Confirmado" : "Finalizado"}
        </Badge>

        <div className="mt-3">
          <BookingSummary
            barbershop={barbershop}
            service={service}
            selectedDate={date}
          />
        </div>

        {isConfirmed && (
          <DownloadCalendarButton className="mt-4 w-full" event={booking} />
        )}

        <h3 className="type-item mt-8 mb-2">Contato</h3>
        {barbershop.phones.map((phone) => (
          <PhoneItem key={phone} phone={phone} />
        ))}
      </SheetBody>

      <SheetFooter className="flex gap-3">
        <SheetClose asChild>
          <Button variant="outline" size="lg" className="flex-1">
            Voltar
          </Button>
        </SheetClose>
        {isConfirmed ? (
          <CancelBookingButton
            bookingId={booking.id}
            onCancelled={onCancelled}
          />
        ) : (
          <Button size="lg" className="flex-1" onClick={onBookAgain}>
            Reservar de novo
          </Button>
        )}
      </SheetFooter>
    </>
  )
}
