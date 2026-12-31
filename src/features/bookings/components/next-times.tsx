import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { getOpenDayLabel } from "../domain/time-slots"

const VISIBLE_TIMES = 3
const HIDDEN_WHEN_NARROW = "nth-3:max-[359px]:hidden"

interface NextTimesProps {
  barbershopName: string
  day: Date | "loading"
  freeTimes: string[]
  selectedTime?: string
  getHref: (time: string) => string
}

export function NextTimes({
  barbershopName,
  day,
  freeTimes,
  selectedTime,
  getHref,
}: NextTimesProps) {
  const isLoading = day === "loading"
  const nextTimes = freeTimes
    .filter((time) => !selectedTime || time >= selectedTime)
    .slice(0, VISIBLE_TIMES)

  return (
    <div className="mt-auto pt-3 sm:pt-4">
      <p className="mb-1.5 flex min-h-5 items-center text-sm text-muted-foreground">
        {!isLoading &&
          `${nextTimes.length > 0 ? "Livre" : "Sem horários"} ${getOpenDayLabel(day)}`}
      </p>
      <div className="grid min-h-11 grid-cols-2 gap-1.5 min-[360px]:grid-cols-3">
        {isLoading
          ? Array.from({ length: VISIBLE_TIMES }, (_, index) => (
              <Skeleton
                key={index}
                className={cn("h-11 rounded-md", HIDDEN_WHEN_NARROW)}
              />
            ))
          : nextTimes.map((time) => (
              <Link
                key={time}
                href={getHref(time)}
                prefetch={false}
                aria-label={`Reservar às ${time} na ${barbershopName}`}
                className={cn(
                  "relative flex h-11 items-center justify-center rounded-md bg-accent text-[0.9375rem] font-medium tabular-nums transition-colors duration-150 hover:bg-primary hover:text-primary-foreground",
                  time === selectedTime && "bg-primary text-primary-foreground",
                  HIDDEN_WHEN_NARROW,
                )}
              >
                {time}
              </Link>
            ))}
      </div>
    </div>
  )
}
