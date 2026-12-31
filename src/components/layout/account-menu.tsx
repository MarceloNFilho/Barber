"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { SignInDialog, useAccount, UserAvatar } from "@/features/account"
import { ChevronDown, LogOutIcon } from "lucide-react"

export function AccountMenu() {
  const { user, firstName, status, signOut } = useAccount()

  if (status === "loading") return <Skeleton className="h-11 w-28" />

  if (!user) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Entrar</Button>
        </DialogTrigger>
        <SignInDialog />
      </Dialog>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="-mr-3 gap-2.5 px-3">
          <UserAvatar
            user={user}
            className="h-8 w-8"
            fallbackClassName="bg-accent text-sm"
          />
          <span className="max-w-32 truncate">{firstName}</span>
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            className="text-muted-foreground"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onSelect={signOut}>
          <LogOutIcon size={18} strokeWidth={1.5} />
          Sair da conta
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
