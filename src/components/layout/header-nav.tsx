"use client"

import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { SignInDialog, useAccount } from "@/features/account"
import Link from "next/link"
import { usePathname } from "next/navigation"

const LINK_CLASS =
  "relative flex h-11 items-center rounded-md px-3 text-[0.9375rem] font-medium text-foreground/75 transition-colors after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:text-foreground hover:after:scale-x-100 aria-[current=page]:text-foreground aria-[current=page]:after:scale-x-100"

export function HeaderNav() {
  const pathname = usePathname()
  const { status } = useAccount()

  const renderLink = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={LINK_CLASS}
    >
      {label}
    </Link>
  )

  return (
    <nav
      aria-label="Principal"
      className="mr-auto flex items-center gap-1 max-lg:hidden"
    >
      {renderLink("/barbershops", "Barbearias")}
      {status === "unauthenticated" ? (
        <Dialog>
          <DialogTrigger className={LINK_CLASS}>Agendamentos</DialogTrigger>
          <SignInDialog />
        </Dialog>
      ) : (
        renderLink("/bookings", "Agendamentos")
      )}
    </nav>
  )
}
