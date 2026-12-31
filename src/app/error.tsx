"use client"

import { useEffect } from "react"
import { TicketNotice } from "@/components/ui/ticket-notice"
import { Button } from "@/components/ui/button"

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="page pt-10 pb-20 lg:pt-16">
      <TicketNotice
        mark="--:--"
        titleAs="h1"
        title="Não foi possível abrir esta página"
        description="A conexão pode ter falhado. Seus agendamentos continuam salvos."
        action={<Button onClick={reset}>Tentar de novo</Button>}
      />
    </div>
  )
}
