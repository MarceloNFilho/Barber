"use client"

import { SignInDialog } from "./sign-in-dialog"
import { Button } from "./ui/button"
import { Dialog, DialogTrigger } from "./ui/dialog"

export function SignInPrompt() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="lg">Entrar</Button>
      </DialogTrigger>
      <SignInDialog />
    </Dialog>
  )
}
