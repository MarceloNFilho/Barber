import type { BarbershopOffer } from "@/features/barbershops"
import { formatCurrency } from "@/lib/format-currency"
import Image from "next/image"
import Link from "next/link"
import { TIME_PARAM } from "../domain/time-slots"
import type { DayStatus } from "../hooks/use-day-availability"
import { NextTimes } from "./next-times"

interface BarbershopCardProps {
  barbershop: BarbershopOffer
  service?: { name: string; price: number }
  listParams: string
  dayStatus: DayStatus
  dayLabel?: string
  freeTimes: string[]
  selectedTime?: string
}

function getLowestPrice({ services }: BarbershopOffer) {
  if (services.length === 0) return undefined
  return Math.min(...services.map(({ price }) => price))
}

export function BarbershopCard({
  barbershop,
  service,
  listParams,
  dayStatus,
  dayLabel,
  freeTimes,
  selectedTime,
}: BarbershopCardProps) {
  const price = service ? service.price : getLowestPrice(barbershop)

  function getHref(time?: string) {
    const params = new URLSearchParams(listParams)
    if (time) params.set(TIME_PARAM, time)
    const query = params.toString()
    return `/barbershops/${barbershop.id}${query && `?${query}`}`
  }

  return (
    <article className="group relative flex h-full overflow-hidden rounded-lg border bg-card transition-colors duration-200 hover:border-input sm:flex-col">
      <div className="relative w-28 shrink-0 bg-secondary sm:aspect-3/2 sm:w-full">
        <Image
          src={barbershop.imageUrl}
          alt=""
          fill
          sizes="(min-width: 640px) 300px, 280px"
          className="photo object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-4">
        <h3 className="type-item text-lg">
          <Link
            href={getHref()}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {barbershop.name}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {barbershop.address}
        </p>
        {price !== undefined && (
          <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">
            {service ? service.name : "A partir de"}{" "}
            <span className="font-semibold whitespace-nowrap text-foreground tabular-nums">
              {formatCurrency(price)}
            </span>
          </p>
        )}

        {dayStatus !== "unavailable" && (
          <NextTimes
            barbershopName={barbershop.name}
            dayLabel={dayLabel}
            freeTimes={freeTimes}
            selectedTime={selectedTime}
            getHref={getHref}
          />
        )}
      </div>
    </article>
  )
}
