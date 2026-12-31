"use client"

import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import {
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { SignInDialog, useAccount } from "@/features/account"
import {
  getQuickSearchHref,
  QUICK_SEARCH_OPTIONS,
} from "@/features/barbershops"
import { CalendarIcon, HomeIcon, LogOutIcon, StoreIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { type ReactNode, useRef } from "react"
import { MenuAccount } from "./menu-account"

const ITEM_CLASS =
  "flex min-h-[52px] w-full items-center gap-4 rounded-md px-3 text-left text-[1.0625rem] font-medium transition-colors hover:bg-accent aria-[current=page]:bg-secondary"

const ICON_PROPS = { size: 20, strokeWidth: 1.5 }

function MenuLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname()

  return (
    <SheetClose asChild>
      <Link
        href={href}
        className={ITEM_CLASS}
        aria-current={pathname === href ? "page" : undefined}
      >
        {children}
      </Link>
    </SheetClose>
  )
}

export function Menu() {
  const { user, signOut } = useAccount()
  const contentRef = useRef<HTMLDivElement>(null)

  const bookingsLabel = (
    <>
      <CalendarIcon {...ICON_PROPS} />
      Agendamentos
    </>
  )

  return (
    <SheetContent
      ref={contentRef}
      className="focus-visible:ring-0 sm:max-w-[380px]"
      onOpenAutoFocus={(event) => {
        event.preventDefault()
        contentRef.current?.focus()
      }}
    >
      <SheetHeader>
        <SheetTitle>Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Navegação, serviços e conta
        </SheetDescription>
      </SheetHeader>

      <SheetBody className="px-3 py-4">
        <MenuAccount />

        <nav aria-label="Principal" className="mt-3 border-t pt-3">
          <MenuLink href="/">
            <HomeIcon {...ICON_PROPS} />
            Início
          </MenuLink>
          <MenuLink href="/barbershops">
            <StoreIcon {...ICON_PROPS} />
            Barbearias
          </MenuLink>
          {user ? (
            <MenuLink href="/bookings">{bookingsLabel}</MenuLink>
          ) : (
            <Dialog>
              <DialogTrigger className={ITEM_CLASS}>
                {bookingsLabel}
              </DialogTrigger>
              <SignInDialog />
            </Dialog>
          )}
        </nav>

        <nav aria-label="Serviços" className="mt-3 border-t pt-3">
          {QUICK_SEARCH_OPTIONS.map((option) => (
            <MenuLink key={option.title} href={getQuickSearchHref(option)}>
              {option.title}
            </MenuLink>
          ))}
        </nav>

        {user && (
          <div className="mt-3 border-t pt-3">
            <button type="button" className={ITEM_CLASS} onClick={signOut}>
              <LogOutIcon {...ICON_PROPS} />
              Sair da conta
            </button>
          </div>
        )}
      </SheetBody>
    </SheetContent>
  )
}
