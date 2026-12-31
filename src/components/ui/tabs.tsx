"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface TabsProps<T extends string> {
  label: string
  tabs: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  className?: string
}

const TAB_CLASS =
  "flex h-11 shrink-0 items-center whitespace-nowrap rounded-md px-5 font-medium"

export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  className,
}: TabsProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const isPositioned = useRef(false)
  const [highlight, setHighlight] = useState<string>()

  useEffect(() => {
    const row = rowRef.current
    if (!row) return

    const update = () => {
      const active = row.querySelector<HTMLElement>("[aria-pressed=true]")
      if (!active) return setHighlight(undefined)

      const left = active.offsetLeft
      const right = row.offsetWidth - left - active.offsetWidth
      setHighlight(`inset(0 ${right}px 0 ${left}px round var(--radius))`)
    }
    update()

    const observer = new ResizeObserver(update)
    observer.observe(row)
    return () => observer.disconnect()
  }, [value, tabs])

  useEffect(() => {
    const track = trackRef.current
    const active = track?.querySelector<HTMLElement>("[aria-pressed=true]")
    if (!track || !active) return

    const trackBox = track.getBoundingClientRect()
    const activeBox = active.getBoundingClientRect()
    const offset =
      activeBox.left +
      activeBox.width / 2 -
      (trackBox.left + trackBox.width / 2)
    track.scrollBy({
      left: offset,
      behavior: isPositioned.current ? "auto" : "instant",
    })
    isPositioned.current = true
  }, [value])

  return (
    <div
      ref={trackRef}
      role="group"
      aria-label={label}
      className={cn(
        "w-fit max-w-full scrollbar-none overflow-x-auto rounded-md bg-secondary p-1 motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <div ref={rowRef} className="relative flex w-max gap-1">
        {tabs.map((tab) => {
          const isActive = tab.value === value
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(tab.value)}
              className={cn(
                TAB_CLASS,
                "text-muted-foreground transition-colors duration-200 hover:text-foreground",
                isActive &&
                  !highlight &&
                  "bg-primary text-primary-foreground hover:text-primary-foreground",
              )}
            >
              {tab.label}
            </button>
          )
        })}

        {highlight && (
          <div
            aria-hidden
            style={{ clipPath: highlight }}
            className="pointer-events-none absolute inset-0 flex gap-1 bg-primary text-primary-foreground transition-[clip-path] duration-500 ease-in-out"
          >
            {tabs.map((tab) => (
              <span key={tab.value} className={TAB_CLASS}>
                {tab.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
