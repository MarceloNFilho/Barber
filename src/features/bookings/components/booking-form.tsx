import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { fromCalendarDate, toCalendarDate } from "@/lib/calendar-date"
import { formatCurrency } from "@/lib/format-currency"
import { formatDate } from "@/lib/format-date"
import { getShopDay } from "@/lib/shop-time"
import { ptBR } from "date-fns/locale"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { createBooking } from "../actions"
import { toStartDate } from "../domain/time-slots"
import type { BookingRequest, CreateBookingError } from "../domain/types"
import { useServiceFreeTimes } from "../hooks/use-service-free-times"
import { BookingTimes } from "./booking-times"

const ERROR_MESSAGES: Record<CreateBookingError, string> = {
  "invalid-slot": "Horário inválido.",
  "past-slot": "Esse horário já passou. Escolha outro.",
  "service-not-found": "Serviço não encontrado.",
  "slot-taken": "Esse horário acabou de ser reservado. Escolha outro.",
}

export interface BookedPeriod {
  startsAt: Date
  endsAt: Date
}

interface BookingFormProps {
  request: BookingRequest
  onBooked: (period: BookedPeriod) => void
}

export function BookingForm({
  request: { service, barbershop, time: requestedTime },
  onBooked,
}: BookingFormProps) {
  const [chosenDay, setChosenDay] = useState<string>()
  const [chosenMonth, setChosenMonth] = useState<Date>()
  const [chosenTime, setChosenTime] = useState(requestedTime)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { freeTimes, reload } = useServiceFreeTimes(service.id, chosenDay)
  const timesRef = useRef<HTMLElement>(null)
  const dayWasChosen = useRef(false)

  const today = getShopDay(new Date())
  const day =
    chosenDay ?? (freeTimes.status === "ready" ? freeTimes.day : undefined)
  const month = chosenMonth ?? toCalendarDate(day ?? today)
  const isCurrentMonth =
    fromCalendarDate(month).slice(0, 7) === today.slice(0, 7)
  const selectedTime =
    freeTimes.status === "ready"
      ? freeTimes.times.find((time) => time === chosenTime)
      : undefined
  const startsAt =
    day && selectedTime ? toStartDate(day, selectedTime) : undefined

  useEffect(() => {
    if (freeTimes.status === "ready" && dayWasChosen.current)
      timesRef.current?.scrollIntoView({ block: "nearest" })
  }, [freeTimes.status])

  function handleDaySelect(date: Date | undefined) {
    if (!date) return
    const nextDay = fromCalendarDate(date)
    dayWasChosen.current = true
    setChosenTime(undefined)
    if (nextDay === chosenDay) reload()
    else setChosenDay(nextDay)
  }

  async function handleConfirm() {
    if (!day || !selectedTime) return

    setIsSubmitting(true)
    try {
      const result = await createBooking({
        serviceId: service.id,
        day,
        time: selectedTime,
      })
      if (result.ok) {
        toast.dismiss()
        onBooked(result)
        return
      }
      toast.error(ERROR_MESSAGES[result.code])
      setChosenDay(day)
      setChosenTime(undefined)
      reload()
    } catch (error) {
      console.error(error)
      toast.error("Não foi possível reservar. Tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle>{service.name}</SheetTitle>
        <SheetDescription>{barbershop.name}</SheetDescription>
      </SheetHeader>

      <SheetBody>
        <Calendar
          mode="single"
          month={month}
          onMonthChange={setChosenMonth}
          showOutsideDays={isCurrentMonth}
          fixedWeeks={isCurrentMonth}
          locale={ptBR}
          selected={day ? toCalendarDate(day) : undefined}
          onSelect={handleDaySelect}
          today={toCalendarDate(today)}
          fromDate={toCalendarDate(today)}
          labels={{
            labelPrevious: () => "Mês anterior",
            labelNext: () => "Próximo mês",
          }}
        />

        <section
          ref={timesRef}
          aria-label="Horários livres"
          aria-busy={freeTimes.status === "loading"}
          className="mt-5 scroll-mb-5 border-t pt-5"
        >
          <BookingTimes
            freeTimes={freeTimes}
            reload={reload}
            selectedTime={selectedTime}
            onSelect={setChosenTime}
          />
        </section>
      </SheetBody>

      <SheetFooter>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <p aria-live="polite" className="first-letter:uppercase">
            {startsAt
              ? `${formatDate(startsAt, "full")} às ${selectedTime}`
              : "Escolha o horário"}
          </p>
          <p className="type-item shrink-0 tabular-nums">
            {formatCurrency(service.price)}
          </p>
        </div>
        <Button
          size="lg"
          className="w-full"
          onClick={handleConfirm}
          disabled={!startsAt || isSubmitting}
        >
          {isSubmitting ? "Reservando..." : "Confirmar reserva"}
        </Button>
      </SheetFooter>
    </>
  )
}
