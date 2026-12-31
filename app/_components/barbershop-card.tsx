import type { Barbershop } from "@/generated/prisma/client"
import Image from "next/image"
import Link from "next/link"
import { currencyFormatter } from "../_helpers/currency-formatter"
import { TIME_PARAM } from "../_helpers/time-slots"
import { cn } from "../_lib/utils"
import { getDayLabel } from "./first-free-time"
import { Skeleton } from "./ui/skeleton"

const VISIBLE_TIMES = 3

interface BarbershopCardProps {
  barbershop: Pick<Barbershop, "id" | "name" | "address" | "imageUrl">
  /** Serviço filtrado; mostra o preço dele nesta barbearia. */
  service?: { name: string; price: number }
  /** Sem filtro, mostra "a partir de" com este preço. */
  lowestPrice?: number
  /** Busca e filtro atuais, para a volta cair na mesma lista. */
  listParams: string
  /** undefined enquanto a agenda carrega; null se a consulta falhar. */
  day: Date | null | undefined
  freeTimes: string[]
  /** Horário escolhido no pente. */
  selectedTime?: string
}

// O nome leva à barbearia (e o clique vale no cartão inteiro); cada horário
// leva à mesma página já com ele escolhido. As fotos do cadastro têm 390 px de
// largura: maiores que isto, elas borram.
export function BarbershopCard({
  barbershop,
  service,
  lowestPrice,
  listParams,
  day,
  freeTimes,
  selectedTime,
}: BarbershopCardProps) {
  const price = service ? service.price : lowestPrice
  const nextTimes = freeTimes
    .filter((time) => !selectedTime || time >= selectedTime)
    .slice(0, VISIBLE_TIMES)

  function getHref(time?: string) {
    const params = new URLSearchParams(listParams)
    if (time) params.set(TIME_PARAM, time)
    const query = params.toString()
    return `/barbershops/${barbershop.id}${query && `?${query}`}`
  }

  return (
    <article className="group relative flex h-full overflow-hidden rounded-lg border bg-card transition-colors duration-200 hover:border-input sm:flex-col">
      <div className="relative w-28 shrink-0 bg-secondary sm:aspect-[3/2] sm:w-full">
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
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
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
            <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">
              {currencyFormatter(price)}
            </span>
          </p>
        )}

        {/* Sem a agenda, a reserva continua funcionando pela página. */}
        {day !== null && (
          <div className="mt-auto pt-3 sm:pt-4">
            <p className="mb-1.5 flex min-h-5 items-center text-sm text-muted-foreground">
              {day &&
                (nextTimes.length > 0
                  ? `Livre ${getDayLabel(day)}`
                  : `Sem horários ${getDayLabel(day)}`)}
            </p>
            <div className="grid min-h-11 grid-cols-2 gap-1.5 min-[360px]:grid-cols-3">
              {day
                ? nextTimes.map((time, index) => (
                    <Link
                      key={time}
                      href={getHref(time)}
                      prefetch={false}
                      aria-label={`Reservar às ${time} na ${barbershop.name}`}
                      className={cn(
                        "relative flex h-11 items-center justify-center rounded-md bg-accent text-[0.9375rem] font-medium tabular-nums transition-colors duration-150 hover:bg-primary hover:text-primary-foreground",
                        time === selectedTime &&
                          "bg-primary text-primary-foreground",
                        index === 2 && "max-[359px]:hidden",
                      )}
                    >
                      {time}
                    </Link>
                  ))
                : Array.from({ length: VISIBLE_TIMES }, (_, index) => (
                    <Skeleton
                      key={index}
                      className={cn(
                        "h-11 rounded-md",
                        index === 2 && "max-[359px]:hidden",
                      )}
                    />
                  ))}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
