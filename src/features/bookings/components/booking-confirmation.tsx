import { Button } from "@/components/ui/button"
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import Link from "next/link"
import { useEffect, useRef } from "react"
import type { BookingRequest } from "../domain/types"
import { BookingTicket } from "./booking-ticket"
import { DownloadCalendarButton } from "./download-calendar-button"

interface BookingConfirmationProps {
  request: BookingRequest
  date: Date
  endsAt: Date
  onClose: () => void
}

export function BookingConfirmation({
  request: { service, barbershop },
  date,
  endsAt,
  onClose,
}: BookingConfirmationProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  return (
    <>
      <SheetHeader>
        <SheetTitle
          ref={titleRef}
          tabIndex={-1}
          className="focus-visible:ring-0 focus-visible:ring-offset-0"
        >
          Horário reservado
        </SheetTitle>
        <SheetDescription className="sr-only">
          {service.name} em {barbershop.name}
        </SheetDescription>
      </SheetHeader>

      <SheetBody>
        <BookingTicket
          date={date}
          service={service}
          barbershop={barbershop}
          stacked
          animated
        />
        <p className="mt-6 text-muted-foreground">
          Se precisar desmarcar, abra a reserva em Agendamentos.
        </p>
      </SheetBody>

      <SheetFooter className="space-y-3">
        <Button asChild size="lg" className="w-full">
          <Link href="/bookings" onClick={onClose}>
            Ver agendamentos
          </Link>
        </Button>
        <DownloadCalendarButton
          size="lg"
          className="w-full"
          event={{ id: service.id, service, barbershop, date, endsAt }}
        />
      </SheetFooter>
    </>
  )
}
