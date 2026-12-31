"use client"

import type { Barbershop } from "@/generated/prisma/client"
import { useSearchParams } from "next/navigation"
import { ReactNode, useEffect, useState } from "react"
import {
  getServiceTerm,
  matchesService,
  quickSearchOptions,
} from "../_constants/quick-search-options"
import { useDayAvailability } from "../_hooks/use-day-availability"
import { getFreeTimes, parseTime, TIME_PARAM } from "../_helpers/time-slots"
import { BarbershopCard } from "./barbershop-card"
import { getDayLabel } from "./first-free-time"
import { TimeComb } from "./time-comb"
import { Tabs } from "./ui/tabs"

export interface ExplorerBarbershop extends Pick<
  Barbershop,
  "id" | "name" | "address" | "imageUrl"
> {
  services: { name: string; price: number }[]
}

const ALL_SERVICES = ""

const SERVICE_TABS = [
  { value: ALL_SERVICES, label: "Todos" },
  ...quickSearchOptions.map((option) => ({
    value: getServiceTerm(option),
    label: option.title,
  })),
]

interface BarbershopExplorerProps {
  barbershops: ExplorerBarbershop[]
  heading: ReactNode
}

function getLowestPrice({ services }: ExplorerBarbershop) {
  if (services.length === 0) return undefined
  return Math.min(...services.map(({ price }) => price))
}

// Os filtros moram na URL: respondem na hora, sem nova consulta, e seguem com
// o cliente até a página da barbearia e de volta.
function setUrlParam(name: string, value: string | undefined) {
  const url = new URL(window.location.href)
  if (value) url.searchParams.set(name, value)
  else url.searchParams.delete(name)
  window.history.replaceState(null, "", url)
}

export function BarbershopExplorer({
  barbershops,
  heading,
}: BarbershopExplorerProps) {
  const searchParams = useSearchParams()
  const activeService = searchParams.get("service") ?? ALL_SERVICES
  const [activeTime, setActiveTime] = useState(() =>
    parseTime(searchParams.get(TIME_PARAM)),
  )
  const { availability, getShopFreeTimes } = useDayAvailability()

  // Arrastar o pente muda o horário muitas vezes por segundo; a URL só
  // acompanha quando ele para.
  useEffect(() => {
    const timeout = setTimeout(() => setUrlParam(TIME_PARAM, activeTime), 250)
    return () => clearTimeout(timeout)
  }, [activeTime])

  const listParams = new URLSearchParams(searchParams)
  if (activeTime) listParams.set(TIME_PARAM, activeTime)
  else listParams.delete(TIME_PARAM)

  const offers = barbershops.flatMap((barbershop) => {
    const service = activeService
      ? barbershop.services.find(({ name }) =>
          matchesService(name, activeService),
        )
      : undefined
    if (activeService && !service) return []
    const freeTimes = getShopFreeTimes(barbershop.id)
    return [{ barbershop, service, freeTimes }]
  })

  const openTimes = availability ? getFreeTimes(availability.day, []) : []
  // Um horário que já passou (link antigo) não filtra nada.
  const time = activeTime && openTimes.includes(activeTime) ? activeTime : ""
  const results = time
    ? offers.filter(({ freeTimes }) => freeTimes.includes(time))
    : offers

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        {heading}
        <p className="text-muted-foreground" role="status">
          {results.length === 1
            ? "1 barbearia"
            : `${results.length} barbearias`}
          {time && ` às ${time}`}
        </p>
      </div>

      <Tabs
        label="Filtrar por serviço"
        tabs={SERVICE_TABS}
        value={activeService}
        onChange={(service) => setUrlParam("service", service)}
        className="mt-5"
      />

      {/* Sem a agenda não há o que escolher; a lista continua funcionando. */}
      {availability !== null && (
        <div className="mt-7">
          <TimeComb
            dayLabel={availability && getDayLabel(availability.day)}
            openTimes={openTimes}
            freeTimes={openTimes.filter((openTime) =>
              offers.some(({ freeTimes }) => freeTimes.includes(openTime)),
            )}
            value={time || undefined}
            onChange={setActiveTime}
          />
        </div>
      )}

      {results.length > 0 ? (
        <ul
          key={activeService}
          className="mt-6 grid animate-in gap-3 duration-300 fade-in-0 sm:mt-7 sm:grid-cols-[repeat(auto-fill,minmax(224px,1fr))] sm:gap-4"
        >
          {results.map(({ barbershop, service, freeTimes }) => (
            <li key={barbershop.id}>
              <BarbershopCard
                barbershop={barbershop}
                listParams={listParams.toString()}
                service={service}
                lowestPrice={getLowestPrice(barbershop)}
                day={availability && availability.day}
                freeTimes={freeTimes}
                selectedTime={time || undefined}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="pt-10">
          <p className="type-section">
            {offers.length > 0
              ? `Nenhuma barbearia livre às ${time}`
              : "Nenhuma barbearia oferece esse serviço"}
          </p>
          <p className="mt-2 max-w-[44ch] text-muted-foreground">
            {offers.length > 0
              ? "Escolha um dos dentes claros do pente: são os horários livres."
              : "Escolha outro serviço ou toque em Todos."}
          </p>
        </div>
      )}
    </>
  )
}
