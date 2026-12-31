"use client"

import * as React from "react"
import { format } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  DayContent,
  DayContentProps,
  DayPicker,
  Row,
  RowProps,
  useDayPicker,
} from "react-day-picker"

import { cn } from "@/app/_lib/utils"
import { buttonVariants } from "@/app/_components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

// Semanas que já passaram só ocupariam espaço: o calendário começa na atual.
function UpcomingRow(props: RowProps) {
  const { fromDate } = useDayPicker()
  if (fromDate && props.dates.every((date) => date < fromDate)) return null
  return <Row {...props} />
}

// Marca onde começa o mês seguinte quando ele aparece na mesma grade.
function DayLabel(props: DayContentProps) {
  const { locale } = useDayPicker()
  if (!props.activeModifiers.outside || props.date.getDate() !== 1)
    return <DayContent {...props} />

  return (
    <span className="flex flex-col items-center leading-none">
      1
      <span className="mt-0.5 text-xs font-normal">
        {format(props.date, "MMM", { locale })}
      </span>
    </span>
  )
}

function Calendar({
  className,
  classNames,
  showOutsideDays = false,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={className}
      classNames={{
        month: "space-y-3",
        caption: "flex h-11 items-center justify-between",
        caption_label: "type-item capitalize",
        nav: "flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "disabled:bg-transparent disabled:opacity-30",
        ),
        table: "w-full border-collapse",
        head_row: "grid grid-cols-7",
        head_cell:
          "p-px pb-2 text-[0.8125rem] font-normal text-muted-foreground",
        row: "grid grid-cols-7",
        cell: "p-0.5",
        day: "relative mx-auto flex h-11 w-full max-w-11 items-center justify-center rounded-md text-base font-medium tabular-nums transition-colors hover:bg-accent",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary focus:bg-primary",
        day_today:
          "after:absolute after:bottom-1.5 after:h-0.5 after:w-3 after:rounded-md after:bg-current",
        day_disabled:
          "pointer-events-none font-normal text-muted-foreground opacity-45",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        Row: UpcomingRow,
        DayContent: DayLabel,
        IconLeft: () => <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />,
        IconRight: () => <ChevronRight className="h-5 w-5" strokeWidth={1.5} />,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
