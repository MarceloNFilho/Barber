"use client"

import { DateStyle, formatDate } from "../_helpers/format-date"
import { useIsBrowser } from "../_hooks/use-is-browser"

const SERVER_TIME_ZONE = "America/Sao_Paulo"

interface LocalDateProps {
  value: Date | string
  format: DateStyle
}

// O servidor roda em UTC. Sem isto, o horário sairia errado no HTML inicial e
// diferente do que o navegador mostra em seguida.
export function LocalDate({ value, format }: LocalDateProps) {
  const isBrowser = useIsBrowser()

  return (
    <time dateTime={new Date(value).toISOString()}>
      {formatDate(value, format, isBrowser ? undefined : SERVER_TIME_ZONE)}
    </time>
  )
}
