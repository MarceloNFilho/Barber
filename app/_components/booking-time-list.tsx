import { cn } from "../_lib/utils"

interface BookingTimeListProps {
  timeList: string[]
  selectedTime: string | undefined
  setSelectedTime: (time: string) => void
}

export function BookingTimeList({
  timeList,
  selectedTime,
  setSelectedTime,
}: BookingTimeListProps) {
  if (timeList.length === 0) {
    return (
      <p className="text-muted-foreground">
        Não há horários livres nesse dia. Escolha outra data.
      </p>
    )
  }

  const periods = [
    { label: "Manhã", times: timeList.filter((time) => time < "12:00") },
    { label: "Tarde", times: timeList.filter((time) => time >= "12:00") },
  ].filter(({ times }) => times.length > 0)

  return (
    <div className="animate-in space-y-5 fade-in-0">
      {periods.map(({ label, times }) => (
        <div key={label} role="group" aria-label={label}>
          <p className="mb-2 text-sm text-muted-foreground">{label}</p>
          <div className="grid grid-cols-4 gap-2">
            {times.map((time) => {
              const isSelected = selectedTime === time
              return (
                <button
                  key={time}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTime(time)}
                  className={cn(
                    "h-11 rounded-md bg-accent font-medium tabular-nums transition-[background-color,scale] duration-150 hover:bg-input active:scale-[0.97]",
                    isSelected &&
                      "bg-primary text-primary-foreground hover:bg-primary",
                  )}
                >
                  {time}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
