"use client"

import { cn } from "@/lib/utils"
import { type KeyboardEvent, useId } from "react"
import { useCombPointer } from "../hooks/use-comb-pointer"
import { CombTeeth } from "./comb-teeth"

const NO_TIME_LABEL = "Qualquer horário"

interface TimeCombProps {
  timeline: string[]
  dayLabel: string | undefined
  openTimes: string[]
  freeTimes: string[]
  value: string | undefined
  onChange: (time: string | undefined) => void
}

export function TimeComb({
  timeline,
  dayLabel,
  openTimes,
  freeTimes,
  value,
  onChange,
}: TimeCombProps) {
  const labelId = useId()
  const [firstOpenTime] = openTimes
  const isReady = firstOpenTime !== undefined
  const firstOpenIndex = isReady ? timeline.indexOf(firstOpenTime) : 0
  const selectedIndex = value ? timeline.indexOf(value) : undefined

  const { hoveredIndex, pointerHandlers } = useCombPointer({
    isEnabled: isReady,
    length: timeline.length,
    onSelect: select,
  })

  const raisedIndex =
    hoveredIndex === undefined
      ? selectedIndex
      : Math.max(hoveredIndex, firstOpenIndex)

  function select(index: number) {
    onChange(timeline[Math.max(index, firstOpenIndex)])
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (value || !event.key.startsWith("Arrow")) return
    event.preventDefault()
    select(firstOpenIndex)
  }

  return (
    <div className="grid items-end gap-x-12 gap-y-4 md:grid-cols-[200px_minmax(0,1fr)]">
      <div className="flex items-end justify-between gap-4 md:block">
        <div>
          <p id={labelId} className="text-[0.9375rem] text-muted-foreground">
            A que horas{dayLabel && ` ${dayLabel}`}?
          </p>
          <p
            aria-hidden
            className={cn(
              "mt-1 flex h-12 items-center md:h-14",
              value
                ? "type-hour text-5xl text-primary md:text-[3.5rem]"
                : "text-xl font-medium whitespace-nowrap lg:text-[1.375rem]/7",
            )}
          >
            {value ?? NO_TIME_LABEL}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className={cn(
            "inline-flex min-h-11 items-center rounded-md text-[0.9375rem] text-muted-foreground underline decoration-input underline-offset-[6px] transition-colors hover:text-foreground",
            !value && "invisible",
          )}
        >
          Limpar horário
        </button>
      </div>

      <div
        {...pointerHandlers}
        className={cn(
          "relative touch-pan-y rounded-md ring-ring ring-offset-4 ring-offset-background select-none has-focus-visible:ring-2",
          isReady ? "cursor-pointer" : "opacity-50",
        )}
      >
        <input
          type="range"
          min={firstOpenIndex}
          max={timeline.length - 1}
          value={selectedIndex ?? firstOpenIndex}
          disabled={!isReady}
          aria-labelledby={labelId}
          aria-valuetext={value ?? NO_TIME_LABEL}
          onKeyDown={handleKeyDown}
          onChange={(event) => select(Number(event.target.value))}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
        <CombTeeth
          timeline={timeline}
          openTimes={openTimes}
          freeTimes={freeTimes}
          selectedIndex={selectedIndex}
          raisedIndex={raisedIndex}
        />
      </div>
    </div>
  )
}
