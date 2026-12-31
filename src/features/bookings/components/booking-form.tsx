import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatCurrency } from "@/lib/format-currency"
import { format, isSameDay, isSameMonth } from "date-fns"
import { ptBR } from "date-fns/locale"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { createBooking } from "../actions"
import { getNextOpenDay, setTime } from "../domain/time-slots"
import type { BookingRequest, CreateBookingError } from "../domain/types"
import { useShopFreeTimes } from "../hooks/use-shop-free-times"
import { BookingTimes } from "./booking-times"

const ERROR_MESSAGES: Record<CreateBookingError, string> = {
  "invalid-slot": "Horário inválido.",
  "past-slot": "Esse horário já passou. Escolha outro.",
  "service-not-found": "Serviço não encontrado.",
  "slot-taken": "Esse horário acabou de ser reservado. Escolha outro.",
}

interface BookingFormProps {
  request: BookingRequest
  onBooked: (date: Date) => void
}

export function BookingForm({
  request: { service, barbershop, time: requestedTime },
  onBooked,
}: BookingFormProps) {
  const [day, setDay] = useState(getNextOpenDay)
  const [month, setMonth] = useState(day)
  const [chosenTime, setChosenTime] = useState(requestedTime)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { freeTimes, reload } = useShopFreeTimes(barbershop.id, day)
  const timesRef = useRef<HTMLElement>(null)
  const dayWasChosen = useRef(false)

  const selectedTime =
    freeTimes.status === "ready"
      ? freeTimes.times.find((time) => time === chosenTime)
      : undefined
  const selectedDate = selectedTime ? setTime(day, selectedTime) : undefined
  const isCurrentMonth = isSameMonth(month, new Date())

  useEffect(() => {
    if (freeTimes.status === "ready" && dayWasChosen.current)
      timesRef.current?.scrollIntoView({ block: "nearest" })
  }, [freeTimes.status])

  function handleDaySelect(nextDay: Date | undefined) {
    if (!nextDay) return
    dayWasChosen.current = true
    setChosenTime(undefined)
    if (isSameDay(nextDay, day)) reload()
    else setDay(nextDay)
  }

  async function handleConfirm() {
    if (!selectedDate) return

    setIsSubmitting(true)
    try {
      const result = await createBooking({
        serviceId: service.id,
        date: selectedDate,
      })
      if (result.ok) {
        toast.dismiss()
        onBooked(selectedDate)
        return
      }
      toast.error(ERROR_MESSAGES[result.code])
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
          onMonthChange={setMonth}
          showOutsideDays={isCurrentMonth}
          fixedWeeks={isCurrentMonth}
          locale={ptBR}
          selected={day}
          onSelect={handleDaySelect}
          fromDate={new Date()}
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
            {selectedDate
              ? format(selectedDate, "EEEE, d 'de' MMMM 'às' HH:mm", {
                  locale: ptBR,
                })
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
          disabled={!selectedDate || isSubmitting}
        >
          {isSubmitting ? "Reservando..." : "Confirmar reserva"}
        </Button>
      </SheetFooter>
    </>
  )
}
