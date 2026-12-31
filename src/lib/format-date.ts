export type DateStyle = "full" | "relative" | "day" | "month" | "time"

const OPTIONS: Record<
  Exclude<DateStyle, "relative">,
  Intl.DateTimeFormatOptions
> = {
  full: { weekday: "long", day: "numeric", month: "long" },
  day: { day: "2-digit" },
  month: { month: "short" },
  time: { hour: "2-digit", minute: "2-digit" },
}

const DAY_IN_MS = 24 * 60 * 60 * 1000

export function formatDate(
  value: Date | string,
  style: DateStyle,
  timeZone?: string,
): string {
  const date = new Date(value)

  if (style === "relative") {
    const dayKey = (day: Date) => day.toLocaleDateString("en-CA", { timeZone })
    const now = new Date()

    if (dayKey(date) === dayKey(now)) return "hoje"
    if (dayKey(date) === dayKey(new Date(now.getTime() + DAY_IN_MS))) {
      return "amanhã"
    }
    return formatDate(date, "full", timeZone)
  }

  return date
    .toLocaleString("pt-BR", { ...OPTIONS[style], timeZone })
    .replace(".", "")
}
