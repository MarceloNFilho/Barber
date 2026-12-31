"use client"

import { Tabs } from "@/components/ui/tabs"
import {
  type BarbershopOffer,
  getServiceTerm,
  matchesService,
  QUICK_SEARCH_OPTIONS,
} from "@/features/barbershops"
import type { ReactNode } from "react"
import { getFreeTimes, getOpenDayLabel } from "../domain/time-slots"
import { useDayAvailability } from "../hooks/use-day-availability"
import { useExplorerFilters } from "../hooks/use-explorer-filters"
import { BarbershopCard } from "./barbershop-card"
import { TimeComb } from "./time-comb"

const ALL_SERVICES = ""

const SERVICE_TABS = [
  { value: ALL_SERVICES, label: "Todos" },
  ...QUICK_SEARCH_OPTIONS.map((option) => ({
    value: getServiceTerm(option),
    label: option.title,
  })),
]

interface BarbershopExplorerProps {
  barbershops: BarbershopOffer[]
  heading: ReactNode
}

export function BarbershopExplorer({
  barbershops,
  heading,
}: BarbershopExplorerProps) {
  const filters = useExplorerFilters()
  const { day, getShopFreeTimes } = useDayAvailability()
  const openDay = day instanceof Date ? day : undefined

  const offers = barbershops.flatMap((barbershop) => {
    const service = filters.service
      ? barbershop.services.find(({ name }) =>
          matchesService(name, filters.service),
        )
      : undefined
    if (filters.service && !service) return []
    return [{ barbershop, service, freeTimes: getShopFreeTimes(barbershop.id) }]
  })

  const openTimes = openDay ? getFreeTimes(openDay, []) : []
  const time = openTimes.find((openTime) => openTime === filters.time)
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
        value={filters.service}
        onChange={filters.setService}
        className="mt-5"
      />

      {day !== "unavailable" && (
        <div className="mt-7">
          <TimeComb
            dayLabel={openDay && getOpenDayLabel(openDay)}
            openTimes={openTimes}
            freeTimes={openTimes.filter((openTime) =>
              offers.some(({ freeTimes }) => freeTimes.includes(openTime)),
            )}
            value={time}
            onChange={filters.setTime}
          />
        </div>
      )}

      {results.length > 0 ? (
        <ul
          key={filters.service}
          className="mt-6 grid animate-in gap-3 duration-300 fade-in-0 sm:mt-7 sm:grid-cols-[repeat(auto-fill,minmax(224px,1fr))] sm:gap-4"
        >
          {results.map(({ barbershop, service, freeTimes }) => (
            <li key={barbershop.id}>
              <BarbershopCard
                barbershop={barbershop}
                listParams={filters.listParams}
                service={service}
                day={day}
                freeTimes={freeTimes}
                selectedTime={time}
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
