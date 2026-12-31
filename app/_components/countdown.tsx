"use client"

import { useEffect, useState } from "react"

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

function getLabel(date: Date) {
  const remaining = date.getTime() - Date.now()
  if (remaining <= 0) return "Agora"

  const [amount, singular, plural] =
    remaining >= 2 * DAY
      ? [Math.floor(remaining / DAY), "dia", "dias"]
      : remaining >= HOUR
        ? [Math.floor(remaining / HOUR), "hora", "horas"]
        : [Math.ceil(remaining / MINUTE), "minuto", "minutos"]

  return amount === 1 ? `Falta 1 ${singular}` : `Faltam ${amount} ${plural}`
}

export function Countdown({ date }: { date: Date | string }) {
  const [label, setLabel] = useState<string>()

  useEffect(() => {
    const update = () => setLabel(getLabel(new Date(date)))
    update()
    const interval = setInterval(update, MINUTE)
    return () => clearInterval(interval)
  }, [date])

  // O espaço reservado evita que o cartão cresça depois de carregar.
  return <>{label ?? "\u00a0"}</>
}
