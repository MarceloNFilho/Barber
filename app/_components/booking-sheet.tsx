"use client"

import type { Barbershop, Booking } from "@/generated/prisma/client"
import { format, isSameMonth } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { createBooking } from "../_actions/create-booking"
import { getBookings } from "../_actions/get-bookings"
import { downloadCalendarFile } from "../_helpers/calendar-file"
import { currencyFormatter } from "../_helpers/currency-formatter"
import { getFreeTimes, getNextOpenDay, setTime } from "../_helpers/time-slots"
import { BookingTicket } from "./booking-ticket"
import { BookingTimeList } from "./booking-time-list"
import { Button } from "./ui/button"
import { Calendar } from "./ui/calendar"
import {
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet"
import { Skeleton } from "./ui/skeleton"

type BookedSlot = Pick<Booking, "date">

export interface BookingRequest {
  service: { id: string; name: string; price: string | number }
  barbershop: Pick<Barbershop, "id" | "name" | "address">
  /** Horário já escolhido na lista, para o próximo dia de expediente. */
  time?: string
}

interface BookingSheetProps {
  request: BookingRequest
  onBooked: () => void
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

// O conteúdo só é montado com a janela aberta, então cada abertura começa do zero.
export function BookingSheet({
  request: { service, barbershop, time: requestedTime },
  onBooked,
  onClose,
  onCloseAutoFocus,
}: BookingSheetProps) {
  // Já abre no primeiro dia de expediente, com os horários à vista.
  const [selectedDay, setSelectedDay] = useState(getNextOpenDay)
  const [month, setMonth] = useState(selectedDay)
  const [selectedTime, setSelectedTime] = useState<string>()
  // undefined enquanto carrega; null se a consulta falhar.
  const [dayBookings, setDayBookings] = useState<BookedSlot[] | null>()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookedDate, setBookedDate] = useState<Date>()
  const latestRequest = useRef(0)
  const timesRef = useRef<HTMLElement>(null)
  const dayWasChosen = useRef(false)
  const bookedTitleRef = useRef<HTMLHeadingElement>(null)

  const loadDayBookings = useCallback(
    async (date: Date) => {
      // Ignora respostas de um dia que o cliente já trocou.
      const request = ++latestRequest.current
      setDayBookings(undefined)

      let bookings: BookedSlot[] | null = null
      try {
        bookings = await getBookings({ date, serviceId: service.id })
      } catch (error) {
        console.error(error)
      }
      if (request !== latestRequest.current) return null
      setDayBookings(bookings)
      return bookings
    },
    [service.id],
  )

  useEffect(() => {
    const day = getNextOpenDay()
    loadDayBookings(day).then((bookings) => {
      if (!bookings || !requestedTime) return
      const freeTimes = getFreeTimes(
        day,
        bookings.map(({ date }) => date),
      )
      if (freeTimes.includes(requestedTime)) setSelectedTime(requestedTime)
    })
  }, [loadDayBookings, requestedTime])

  useEffect(() => {
    if (dayBookings && dayWasChosen.current)
      timesRef.current?.scrollIntoView({ block: "nearest" })
  }, [dayBookings])

  // O botão de confirmar some; leva o foco (e o leitor de tela) ao resultado.
  useEffect(() => {
    if (bookedDate) bookedTitleRef.current?.focus()
  }, [bookedDate])

  const timeList = useMemo(() => {
    if (!dayBookings) return []
    return getFreeTimes(
      selectedDay,
      dayBookings.map(({ date }) => date),
    )
  }, [dayBookings, selectedDay])

  const selectedDate = selectedTime
    ? setTime(selectedDay, selectedTime)
    : undefined

  function handleDateSelect(date: Date | undefined) {
    // Tocar de novo no dia escolhido não deve desfazer a escolha.
    if (!date) return
    dayWasChosen.current = true
    setSelectedDay(date)
    setSelectedTime(undefined)
    loadDayBookings(date)
  }

  async function handleCreateBooking() {
    if (!selectedDate) return

    setIsSubmitting(true)
    try {
      const { error } = await createBooking({
        serviceId: service.id,
        date: selectedDate,
      })

      if (error) {
        toast.error(error)
        setSelectedTime(undefined)
        loadDayBookings(selectedDate)
        return
      }

      toast.dismiss()
      setBookedDate(selectedDate)
      onBooked()
    } catch (error) {
      console.error(error)
      toast.error("Não foi possível reservar. Tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (bookedDate) {
    return (
      <SheetContent onCloseAutoFocus={onCloseAutoFocus}>
        <SheetHeader>
          <SheetTitle
            ref={bookedTitleRef}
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
            date={bookedDate}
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
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() =>
              downloadCalendarFile({ service, barbershop, date: bookedDate })
            }
          >
            Salvar no meu calendário
          </Button>
        </SheetFooter>
      </SheetContent>
    )
  }

  return (
    <SheetContent onCloseAutoFocus={onCloseAutoFocus}>
      <SheetHeader>
        <SheetTitle>{service.name}</SheetTitle>
        <SheetDescription>{barbershop.name}</SheetDescription>
      </SheetHeader>

      <SheetBody>
        <Calendar
          mode="single"
          month={month}
          onMonthChange={setMonth}
          // No mês atual, a grade segue pelos primeiros dias do próximo:
          // no dia 31 o cliente ainda vê mais de uma semana.
          showOutsideDays={isSameMonth(month, new Date())}
          fixedWeeks={isSameMonth(month, new Date())}
          locale={ptBR}
          selected={selectedDay}
          onSelect={handleDateSelect}
          fromDate={new Date()}
          labels={{
            labelPrevious: () => "Mês anterior",
            labelNext: () => "Próximo mês",
          }}
        />

        <section
          ref={timesRef}
          aria-label="Horários livres"
          aria-busy={dayBookings === undefined}
          className="mt-5 scroll-mb-5 border-t pt-5"
        >
          {dayBookings === undefined && (
            <div className="grid grid-cols-4 gap-2 pt-7">
              {Array.from({ length: 12 }, (_, index) => (
                <Skeleton key={index} className="h-11 rounded-md" />
              ))}
            </div>
          )}

          {dayBookings === null && (
            <>
              <p className="mb-4 text-muted-foreground">
                Não foi possível carregar os horários.
              </p>
              <Button
                variant="outline"
                onClick={() => loadDayBookings(selectedDay)}
              >
                Tentar de novo
              </Button>
            </>
          )}

          {dayBookings && (
            <BookingTimeList
              timeList={timeList}
              selectedTime={selectedTime}
              setSelectedTime={setSelectedTime}
            />
          )}
        </section>
      </SheetBody>

      <SheetFooter>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <p aria-live="polite" className="first-letter:uppercase">
            {selectedDate
              ? format(selectedDate, "EEEE, d 'de' MMMM 'às' HH:mm", {
                  locale: ptBR,
                })
              : "Escolha o horário"}
          </p>
          <p className="type-item shrink-0 tabular-nums">
            {currencyFormatter(Number(service.price))}
          </p>
        </div>
        <Button
          size="lg"
          className="w-full"
          onClick={handleCreateBooking}
          disabled={!selectedDate || isSubmitting}
        >
          {isSubmitting ? "Reservando..." : "Confirmar reserva"}
        </Button>
      </SheetFooter>
    </SheetContent>
  )
}
