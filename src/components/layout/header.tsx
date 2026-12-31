"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetTrigger } from "@/components/ui/sheet"
import { Search } from "@/features/barbershops"
import { cn } from "@/lib/utils"
import { MenuIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { AccountMenu } from "./account-menu"
import { HeaderNav } from "./header-nav"
import { Logo } from "./logo"
import { Menu } from "./menu"

const SOLID_AFTER_IN_PX = 16

export function Header() {
  const pathname = usePathname()
  const [isScrolled, setIsScrolled] = useState(false)
  const isOverBanner = pathname === "/" && !isScrolled

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > SOLID_AFTER_IN_PX)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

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

        <HeaderNav />

        <div className="flex items-center gap-3 max-lg:hidden">
          <div className="w-[260px] xl:w-[300px]">
            <Suspense>
              <Search />
            </Suspense>
          </div>
          <AccountMenu />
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
