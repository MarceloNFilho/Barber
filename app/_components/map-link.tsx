import type { Barbershop } from "@/generated/prisma/client"
import { cn } from "../_lib/utils"

interface MapLinkProps {
  barbershop: Pick<Barbershop, "name" | "address">
  className?: string
}

export function MapLink({ barbershop, className }: MapLinkProps) {
  const query = encodeURIComponent(`${barbershop.name}, ${barbershop.address}`)

  return (
    <a
      href={`https://www.google.com/maps/search/?api=1&query=${query}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-11 items-center underline decoration-input underline-offset-[6px] transition-colors hover:text-foreground hover:decoration-foreground",
        className,
      )}
    >
      {barbershop.address}
      <span className="sr-only">, ver no mapa em outra aba</span>
    </a>
  )
}
