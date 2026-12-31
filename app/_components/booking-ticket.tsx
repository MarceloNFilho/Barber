import type { Barbershop, BarbershopService } from "@/generated/prisma/client"
import { ReactNode } from "react"
import { cn } from "../_lib/utils"
import { Countdown } from "./countdown"
import { LocalDate } from "./local-date"

interface BookingTicketProps {
  date: Date | string
  service: Pick<BarbershopService, "name">
  barbershop: Pick<Barbershop, "name" | "address">
  /** Empilhado cabe em janelas estreitas; o padrão deita a partir de "sm". */
  stacked?: boolean
  animated?: boolean
  action?: ReactNode
}

// A placa de bronze do horário reservado, dividida na diagonal como um
// bilhete destacado.
export function BookingTicket({
  date,
  service,
  barbershop,
  stacked = false,
  animated = false,
  action,
}: BookingTicketProps) {
  return (
    <span
      className={cn(
        "ticket text-left text-primary-foreground",
        !stacked && "ticket-row",
        animated && "ticket-animated",
      )}
    >
      <span className="ticket-time">
        <span className="type-hour block text-[4rem] lg:text-[5rem]">
          <LocalDate value={date} format="time" />
        </span>
      </span>
      <span className="ticket-details">
        <span className="min-w-0 flex-1">
          <span className="block text-lg leading-snug font-semibold first-letter:uppercase">
            <LocalDate value={date} format="relative" />
          </span>
          <span className="mt-1 block leading-snug">
            {service.name} em {barbershop.name}
          </span>
          <span className="block leading-snug">{barbershop.address}</span>
        </span>
        <span
          className={cn(
            "flex flex-wrap items-center justify-between gap-x-6 gap-y-1 font-semibold",
            !stacked && "sm:shrink-0 sm:flex-col sm:items-end",
          )}
        >
          <Countdown date={date} />
          {action}
        </span>
      </span>
    </span>
  )
}
