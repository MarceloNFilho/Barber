"use client"

import { toast } from "sonner"
import { Button } from "@/components/ui/button"

interface PhoneItemProps {
  phone: string
}

export function PhoneItem({ phone }: PhoneItemProps) {
  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(phone)
      toast.success("Telefone copiado")
    } catch {
      toast.error("Não foi possível copiar o telefone.")
    }
  }

  return (
    <div className="flex min-h-[52px] items-center justify-between gap-4 border-t">
      <a
        href={`tel:${phone.replace(/\D/g, "")}`}
        className="flex min-h-11 items-center tabular-nums underline-offset-[6px] hover:underline"
      >
        {phone}
      </a>
      <Button
        variant="ghost"
        className="-mr-4 text-muted-foreground hover:text-foreground"
        aria-label={`Copiar telefone ${phone}`}
        onClick={handleCopyPhone}
      >
        Copiar
      </Button>
    </div>
  )
}
