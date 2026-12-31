import { cn } from "@/lib/utils"
import { TIME_LIST } from "../domain/time-slots"

const TEETH_OFFSETS = [-1 / 3, 0, 1 / 3]
const RESTING_SCALE = 0.62
const SLOTS_PER_LABEL = 4

function getToothScale(distance: number) {
  return RESTING_SCALE + (1 - RESTING_SCALE) * Math.exp(-(distance ** 2) / 1.4)
}

interface CombTeethProps {
  openTimes: string[]
  freeTimes: string[]
  selectedIndex: number | undefined
  raisedIndex: number | undefined
}

export function CombTeeth({
  openTimes,
  freeTimes,
  selectedIndex,
  raisedIndex,
}: CombTeethProps) {
  return (
    <div aria-hidden>
      <div className="h-3.5 rounded-md bg-input/60" />
      <div className="-mt-1 grid h-16 auto-cols-fr grid-flow-col">
        {TIME_LIST.map((time, index) => {
          const isOpen = openTimes.includes(time)
          const isFree = isOpen && freeTimes.includes(time)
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
                      index === selectedIndex && "bg-primary",
                    )}
                  />
                )
              })}
            </span>
          )
        })}
      </div>
      <div className="mt-1 grid auto-cols-fr grid-flow-col text-[0.8125rem] text-muted-foreground tabular-nums">
        {TIME_LIST.map((time, index) => (
          <span
            key={time}
            className="flex h-5 w-0 justify-center justify-self-center"
          >
            {index % SLOTS_PER_LABEL === 0 && `${Number(time.slice(0, 2))}h`}
          </span>
        ))}
      </div>
    </div>
  )
}
