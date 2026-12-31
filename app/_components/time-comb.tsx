"use client"

import { KeyboardEvent, PointerEvent, useId, useRef, useState } from "react"
import { TIME_LIST } from "../_constants/time-list"
import { cn } from "../_lib/utils"

interface TimeCombProps {
  /** "hoje" ou "amanhã"; undefined enquanto a agenda carrega. */
  dayLabel: string | undefined
  /** Horários que ainda não passaram. */
  openTimes: string[]
  /** Horários com pelo menos uma barbearia livre. */
  freeTimes: string[]
  value: string | undefined
  onChange: (time: string | undefined) => void
}

const DRAG_THRESHOLD_IN_PX = 6

// Três dentes por horário deixam a régua com cara de pente; o do meio marca a
// hora.
const TEETH_OFFSETS = [-1 / 3, 0, 1 / 3]
const RESTING_SCALE = 0.62

// Os dentes crescem em onda em volta do horário apontado.
function getToothScale(distance: number) {
  return RESTING_SCALE + (1 - RESTING_SCALE) * Math.exp(-(distance ** 2) / 1.4)
}

// Uma régua de horários em forma de pente: cada passo é meia hora. O desenho é
// só visual; por baixo há um controle deslizante comum, para teclado e leitor
// de tela.
export function TimeComb({
  dayLabel,
  openTimes,
  freeTimes,
  value,
  onChange,
}: TimeCombProps) {
  const labelId = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef<number | null>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number>()

  const isReady = dayLabel !== undefined && openTimes.length > 0
  const firstOpenIndex = isReady ? TIME_LIST.indexOf(openTimes[0]) : 0
  const selectedIndex = value ? TIME_LIST.indexOf(value) : undefined
  const raisedIndex = hoveredIndex ?? selectedIndex

  function getIndexAt(clientX: number) {
    const { left, width } = trackRef.current!.getBoundingClientRect()
    const index = Math.floor(((clientX - left) / width) * TIME_LIST.length)
    return Math.min(Math.max(index, firstOpenIndex), TIME_LIST.length - 1)
  }

  function select(index: number) {
    onChange(TIME_LIST[Math.max(index, firstOpenIndex)])
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!isReady || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    // No toque, espera: o cliente pode só estar rolando a página.
    if (event.pointerType === "mouse") select(getIndexAt(event.clientX))
    else touchStart.current = event.clientX
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!isReady) return
    const index = getIndexAt(event.clientX)

    if (event.pointerType === "mouse") {
      setHoveredIndex(index)
      if (event.buttons === 1) select(index)
      return
    }
    if (touchStart.current === null) return
    const distance = Math.abs(event.clientX - touchStart.current)
    if (distance < DRAG_THRESHOLD_IN_PX) return
    touchStart.current = Infinity // já está arrastando
    select(index)
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (touchStart.current !== null) select(getIndexAt(event.clientX))
    touchStart.current = null
  }

  function handleKeyDown(event: KeyboardEvent) {
    // Sem escolha ainda, a primeira seta leva ao primeiro horário.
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
                : "whitespace-nowrap text-xl font-medium lg:text-[1.375rem]",
            )}
          >
            {value ?? "Qualquer horário"}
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
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (touchStart.current = null)}
        onPointerLeave={() => setHoveredIndex(undefined)}
        className={cn(
          "group/comb relative touch-pan-y select-none rounded-md ring-ring ring-offset-4 ring-offset-background has-[:focus-visible]:ring-2",
          isReady ? "cursor-pointer" : "opacity-50",
        )}
      >
        <input
          type="range"
          min={firstOpenIndex}
          max={TIME_LIST.length - 1}
          value={selectedIndex ?? firstOpenIndex}
          disabled={!isReady}
          aria-labelledby={labelId}
          aria-valuetext={value ?? "Qualquer horário"}
          onKeyDown={handleKeyDown}
          onChange={(event) => select(Number(event.target.value))}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />

        <div aria-hidden>
          <div className="h-3.5 rounded-md bg-input/60" />
          <div className="-mt-1 grid h-16 auto-cols-fr grid-flow-col">
            {TIME_LIST.map((time, index) => {
              const isOpen = isReady && openTimes.includes(time)
              const isFree = isOpen && freeTimes.includes(time)
              const isSelected = index === selectedIndex
              return (
                <span key={time} className="grid grid-cols-3">
                  {TEETH_OFFSETS.map((offset) => {
                    const scale =
                      raisedIndex === undefined || !isOpen
                        ? RESTING_SCALE
                        : getToothScale(index + offset - raisedIndex)
                    return (
                      <span
                        key={offset}
                        style={{ transform: `scaleY(${scale})` }}
                        className={cn(
                          "h-full w-[2px] origin-top justify-self-center rounded-b-md bg-foreground/70 transition-[transform,background-color] duration-200 ease-out md:w-1",
                          !isFree && "bg-input/60",
                          isSelected && "bg-primary",
                        )}
                      />
                    )
                  })}
                </span>
              )
            })}
          </div>
          <div className="mt-1 grid auto-cols-fr grid-flow-col text-[0.8125rem] tabular-nums text-muted-foreground">
            {TIME_LIST.map((time, index) => (
              <span
                key={time}
                className="flex h-5 w-0 justify-center justify-self-center"
              >
                {index % 4 === 0 && `${Number(time.slice(0, 2))}h`}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
