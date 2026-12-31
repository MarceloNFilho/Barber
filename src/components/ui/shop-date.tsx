import { type DateStyle, formatDate } from "@/lib/format-date"

interface ShopDateProps {
  value: Date | string
  format: DateStyle
}

export function ShopDate({ value, format }: ShopDateProps) {
  return (
    <time dateTime={new Date(value).toISOString()} suppressHydrationWarning>
      {formatDate(value, format)}
    </time>
  )
}
