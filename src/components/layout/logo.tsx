import { bodoni, michroma } from "@/lib/fonts"
import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-2.5 text-base whitespace-nowrap",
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
