"use client"

import Image from "next/image"
import { currencyFormatter } from "../_helpers/currency-formatter"
import { useBooking } from "../_providers/booking"
import { BookingRequest } from "./booking-sheet"
import { Button } from "./ui/button"

interface ServiceItemProps {
  service: BookingRequest["service"] & { description: string; imageUrl: string }
  barbershop: BookingRequest["barbershop"]
  /** Horário que o cliente escolheu na lista. */
  time?: string
  /** O serviço que o cliente filtrou na lista. */
  isHighlighted?: boolean
}

export function ServiceItem({
  service,
  barbershop,
  time,
  isHighlighted,
}: ServiceItemProps) {
  const { startBooking } = useBooking()

  return (
    <li className="group relative grid grid-cols-[72px_1fr_auto] items-center gap-x-4 gap-y-3 border-t py-5 sm:grid-cols-[112px_1fr_auto_auto] sm:gap-x-6">
      <div className="relative h-[72px] overflow-hidden rounded-md bg-secondary sm:h-20">
        <Image
          src={service.imageUrl}
          alt=""
          fill
          sizes="125px"
          className="photo object-cover"
        />
      </div>

      <div className="max-sm:col-span-2">
        <h3 className="type-item">{service.name}</h3>
        <p className="mt-1 max-w-[46ch] text-[0.9375rem] leading-snug text-muted-foreground">
          {service.description}
        </p>
      </div>

      <p className="type-item tabular-nums max-sm:col-start-2">
        {currencyFormatter(Number(service.price))}
      </p>

      {/* O ::after estende o clique para a linha inteira. Uma transformação no
          botão o encolheria no meio do clique, por isso ela é desligada. */}
      <Button
        id={`reservar-${service.id}`}
        variant={isHighlighted ? "default" : "secondary"}
        className="![transform:none] after:absolute after:inset-0 group-hover:bg-primary group-hover:text-primary-foreground"
        aria-label={`Reservar ${service.name}`}
        onClick={() =>
          startBooking({
            service: {
              id: service.id,
              name: service.name,
              price: service.price,
            },
            barbershop,
            time,
          })
        }
      >
        Reservar
      </Button>
    </li>
  )
}
