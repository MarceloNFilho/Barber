import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { useServiceFreeTimes } from "../hooks/use-service-free-times"
import { BookingTimeList } from "./booking-time-list"

const SKELETON_COUNT = 12

interface BookingTimesProps extends ReturnType<typeof useServiceFreeTimes> {
  selectedTime: string | undefined
  onSelect: (time: string) => void
}

export function BookingTimes({
  freeTimes,
  reload,
  selectedTime,
  onSelect,
}: BookingTimesProps) {
  if (freeTimes.status === "loading") {
    return (
      <div className="grid grid-cols-4 gap-2 pt-7">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-11 rounded-md" />
        ))}
      </div>
    )
  }

  if (freeTimes.status === "error") {
    return (
      <>
        <p className="mb-4 text-muted-foreground">
          Não foi possível carregar os horários.
        </p>
        <Button variant="outline" onClick={reload}>
          Tentar de novo
        </Button>
      </>
    )
  }

  return (
    <BookingTimeList
      times={freeTimes.times}
      selectedTime={selectedTime}
      onSelect={onSelect}
    />
  )
}
