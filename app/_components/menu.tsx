"use client"

import { CalendarIcon, HomeIcon, LogOutIcon, StoreIcon } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  getQuickSearchHref,
  quickSearchOptions,
} from "../_constants/quick-search-options"
import { SignInDialog } from "./sign-in-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Button } from "./ui/button"
import { Dialog, DialogTrigger } from "./ui/dialog"
import {
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet"

const ITEM_CLASS =
  "flex min-h-[52px] w-full items-center gap-4 rounded-md px-3 text-left text-[1.0625rem] font-medium transition-colors hover:bg-accent aria-[current=page]:bg-secondary"

export function Menu() {
  const { data } = useSession()
  const pathname = usePathname()

  return (
    <SheetContent
      className="focus-visible:ring-0 sm:max-w-[380px]"
      // Sem isto o foco começaria em "Sair da conta", o primeiro botão.
      onOpenAutoFocus={(event) => {
        event.preventDefault()
        ;(event.currentTarget as HTMLElement).focus()
      }}
    >
      <SheetHeader>
        <SheetTitle>Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Navegação, serviços e conta
        </SheetDescription>
      </SheetHeader>

      <SheetBody className="px-3 py-4">
        {data?.user ? (
          <div className="flex items-center gap-4 px-3 py-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={data.user.image ?? ""} alt="" />
              <AvatarFallback>{data.user.name?.[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="type-item truncate">{data.user.name}</p>
              <p className="truncate text-sm text-muted-foreground">
                {data.user.email}
              </p>
            </div>
          </div>
        ) : (
          <div className="px-3 py-3">
            <p className="mb-4 text-muted-foreground">
              Entre para marcar horários e acompanhar seus agendamentos.
            </p>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full">
                  Entrar
                </Button>
              </DialogTrigger>
              <SignInDialog />
            </Dialog>
          </div>
        )}

        <nav aria-label="Principal" className="mt-3 border-t pt-3">
          <SheetClose asChild>
            <Link
              href="/"
              className={ITEM_CLASS}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              <HomeIcon size={20} strokeWidth={1.5} />
              Início
            </Link>
          </SheetClose>
          <SheetClose asChild>
            <Link
              href="/barbershops"
              className={ITEM_CLASS}
              aria-current={pathname === "/barbershops" ? "page" : undefined}
            >
              <StoreIcon size={20} strokeWidth={1.5} />
              Barbearias
            </Link>
          </SheetClose>

          {data?.user ? (
            <SheetClose asChild>
              <Link
                href="/bookings"
                className={ITEM_CLASS}
                aria-current={pathname === "/bookings" ? "page" : undefined}
              >
                <CalendarIcon size={20} strokeWidth={1.5} />
                Agendamentos
              </Link>
            </SheetClose>
          ) : (
            <Dialog>
              <DialogTrigger className={ITEM_CLASS}>
                <CalendarIcon size={20} strokeWidth={1.5} />
                Agendamentos
              </DialogTrigger>
              <SignInDialog />
            </Dialog>
          )}
        </nav>

        <nav aria-label="Serviços" className="mt-3 border-t pt-3">
          {quickSearchOptions.map((option) => (
            <SheetClose key={option.title} asChild>
              <Link href={getQuickSearchHref(option)} className={ITEM_CLASS}>
                {option.title}
              </Link>
            </SheetClose>
          ))}
        </nav>

        {data?.user && (
          <div className="mt-3 border-t pt-3">
            <button
              type="button"
              className={ITEM_CLASS}
              onClick={() => signOut()}
            >
              <LogOutIcon size={20} strokeWidth={1.5} />
              Sair da conta
            </button>
          </div>
        )}
      </SheetBody>
    </SheetContent>
  )
}
