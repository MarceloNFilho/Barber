"use client"

import { Button, type ButtonProps } from "@/components/ui/button"
import { buildCalendarFile, type CalendarEvent } from "../domain/calendar-file"

const FILE_NAME = "reserva-lozzato-barbershop.ics"

interface DownloadCalendarButtonProps extends Pick<
  ButtonProps,
  "size" | "className"
> {
  event: CalendarEvent
}

export function DownloadCalendarButton({
  event,
  ...props
}: DownloadCalendarButtonProps) {
  function handleClick() {
    const file = new Blob([buildCalendarFile(event)], { type: "text/calendar" })
    const url = URL.createObjectURL(file)
    const link = document.createElement("a")
    link.href = url
    link.download = FILE_NAME
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <Button variant="outline" onClick={handleClick} {...props}>
      Salvar no meu calendário
    </Button>
  )
}
