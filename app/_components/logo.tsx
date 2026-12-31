import { bodoni, michroma } from "../_lib/fonts"
import { cn } from "../_lib/utils"

// LOZZATO segue o padrão da empresa: Michroma, espaçado, com o nome do produto
// ao lado, na mesma linha. A personalidade fica no BarberShop: um itálico que
// afina e engrossa como fio de navalha, em bronze.
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-2.5 whitespace-nowrap text-base",
        className,
      )}
    >
      <span
        className={cn(
          michroma.className,
          "text-[0.8125em] leading-none tracking-[0.12em]",
        )}
      >
        LOZZATO
      </span>
      <span
        className={cn(
          bodoni.className,
          "text-[1.3em] leading-none tracking-[-0.01em] text-primary",
        )}
      >
        BarberShop
      </span>
    </span>
  )
}
