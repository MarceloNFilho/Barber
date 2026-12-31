import { addDays, getShopDay, SHOP_TIME_ZONE } from "./shop-time"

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

export function formatDate(value: Date | string, style: DateStyle): string {
  const date = new Date(value)

  if (style === "relative") {
    const day = getShopDay(date)
    const today = getShopDay(new Date())
    if (day === today) return "hoje"
    if (day === addDays(today, 1)) return "amanhã"
    return formatDate(date, "full")
  }

  return date
    .toLocaleString("pt-BR", { ...OPTIONS[style], timeZone: SHOP_TIME_ZONE })
    .replace(".", "")
}
