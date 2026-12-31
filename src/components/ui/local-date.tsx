"use client"

import { DateStyle, formatDate } from "@/lib/format-date"
import { useIsBrowser } from "@/lib/use-is-browser"

const SERVER_TIME_ZONE = "America/Sao_Paulo"

interface LocalDateProps {
  value: Date | string
  format: DateStyle
}

export function LocalDate({ value, format }: LocalDateProps) {
  const isBrowser = useIsBrowser()

  return (
    <time dateTime={new Date(value).toISOString()}>
      {formatDate(value, format, isBrowser ? undefined : SERVER_TIME_ZONE)}
    </time>
  )
}
