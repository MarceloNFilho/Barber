import Link from "next/link"
import { Logo } from "./logo"

const LINK_CLASS =
  "inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"

export function Footer() {
  return (
    <footer className="border-t">
      <div className="page pb-8 pt-12 lg:pt-20">
        <Logo className="text-[clamp(1.25rem,6.2vw,5.7rem)]" />
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 lg:mt-14">
          <nav aria-label="Rodapé" className="flex gap-8">
            <Link href="/barbershops" className={LINK_CLASS}>
              Barbearias
            </Link>
            <Link href="/bookings" className={LINK_CLASS}>
              Agendamentos
            </Link>
          </nav>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Lozzato BarberShop
          </p>
        </div>
      </div>
    </footer>
  )
}
