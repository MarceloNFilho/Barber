"use client"

import { ChevronDown, LogOutIcon, MenuIcon } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { cn } from "../_lib/utils"
import { Logo } from "./logo"
import { Menu } from "./menu"
import { Search } from "./search"
import { SignInDialog } from "./sign-in-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Button } from "./ui/button"
import { Dialog, DialogTrigger } from "./ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { Sheet, SheetTrigger } from "./ui/sheet"
import { Skeleton } from "./ui/skeleton"

const NAV_LINK_CLASS =
  "relative flex h-11 items-center rounded-md px-3 text-[0.9375rem] font-medium text-foreground/75 transition-colors after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:text-foreground hover:after:scale-x-100 aria-[current=page]:text-foreground aria-[current=page]:after:scale-x-100"

export function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const { data, status } = useSession()

  const [isScrolled, setIsScrolled] = useState(false)
  // Na home o cabeçalho faz parte do banner até o cliente começar a rolar.
  const isOverBanner = pathname === "/" && !isScrolled

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > 16)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  function handleSignOutClick() {
    signOut().then(() => router.push("/"))
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-colors duration-300",
        isOverBanner ? "border-transparent" : "bg-background",
      )}
    >
      <div className="page flex h-[68px] items-center justify-between gap-8 lg:h-20">
        <Link href="/" className="flex h-11 items-center rounded-md">
          <Logo className="lg:text-lg" />
        </Link>

        <nav
          aria-label="Principal"
          className="mr-auto flex items-center gap-1 max-lg:hidden"
        >
          <Link
            href="/barbershops"
            aria-current={pathname === "/barbershops" ? "page" : undefined}
            className={NAV_LINK_CLASS}
          >
            Barbearias
          </Link>
          {status === "unauthenticated" ? (
            <Dialog>
              <DialogTrigger className={NAV_LINK_CLASS}>
                Agendamentos
              </DialogTrigger>
              <SignInDialog />
            </Dialog>
          ) : (
            <Link
              href="/bookings"
              aria-current={pathname === "/bookings" ? "page" : undefined}
              className={NAV_LINK_CLASS}
            >
              Agendamentos
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 max-lg:hidden">
          <div className="w-[260px] xl:w-[300px]">
            <Suspense>
              <Search />
            </Suspense>
          </div>

          {status === "loading" && <Skeleton className="h-11 w-28" />}

          {status === "authenticated" && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="-mr-3 gap-2.5 px-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={data.user?.image ?? ""} alt="" />
                    <AvatarFallback className="bg-accent text-sm">
                      {data.user?.name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span className="max-w-32 truncate">
                    {data.user?.name?.split(" ")[0]}
                  </span>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.75}
                    className="text-muted-foreground"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onSelect={handleSignOutClick}>
                  <LogOutIcon size={18} strokeWidth={1.5} />
                  Sair da conta
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {status === "unauthenticated" && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Entrar</Button>
              </DialogTrigger>
              <SignInDialog />
            </Dialog>
          )}
        </div>

        <div className="-mr-2.5 lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost" aria-label="Abrir menu">
                <MenuIcon size={24} strokeWidth={1.5} />
              </Button>
            </SheetTrigger>
            <Menu />
          </Sheet>
        </div>
      </div>
    </header>
  )
}
