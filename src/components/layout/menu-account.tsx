import { Button } from "@/components/ui/button"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { SignInDialog, useAccount, UserAvatar } from "@/features/account"

export function MenuAccount() {
  const { user } = useAccount()

  if (!user) {
    return (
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
    )
  }

  return (
    <div className="flex items-center gap-4 px-3 py-3">
      <UserAvatar user={user} className="h-12 w-12" />
      <div className="min-w-0">
        <p className="type-item truncate">{user.name}</p>
        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
      </div>
    </div>
  )
}
