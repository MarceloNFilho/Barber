import { ReactNode } from "react"

interface TicketNoticeProps {
  /** Texto curto no lugar do horário, como "--:--" ou "404". */
  mark: string
  title: string
  description: string
  /** Use "h1" quando o aviso for o título da página. */
  titleAs?: "h1" | "h2"
  action?: ReactNode
}

// O bilhete do horário reservado, ainda em branco: usado quando não há o que
// mostrar. Fica em grafite porque o bronze é só do horário marcado.
export function TicketNotice({
  mark,
  title,
  description,
  titleAs: TitleTag = "h2",
  action,
}: TicketNoticeProps) {
  return (
    <div className="ticket ticket-row ticket-blank">
      <div className="ticket-time" aria-hidden>
        <span className="type-numeral block text-[3.5rem] text-muted-foreground lg:text-[4.25rem]">
          {mark}
        </span>
      </div>
      <div className="ticket-details">
        <div className="min-w-0 flex-1">
          <TitleTag className="type-section">{title}</TitleTag>
          <p className="mt-1.5 max-w-[44ch] text-muted-foreground">
            {description}
          </p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  )
}
