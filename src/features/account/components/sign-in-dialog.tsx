"use client"

import { Button } from "@/components/ui/button"
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Image from "next/image"
import { useState } from "react"
import { signInWithGoogle } from "../auth-client"

interface SignInDialogProps {
  onBeforeSignIn?: () => void
  onCloseAutoFocus?: (event: Event) => void
}

export function SignInDialog({
  onBeforeSignIn,
  onCloseAutoFocus,
}: SignInDialogProps) {
  const [isRedirecting, setIsRedirecting] = useState(false)

  function handleSignInWithGoogleClick() {
    onBeforeSignIn?.()
    setIsRedirecting(true)
    signInWithGoogle().catch((error) => {
      console.error(error)
      setIsRedirecting(false)
    })
  }

  return (
    <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
      <DialogHeader>
        <DialogTitle>Entre na sua conta</DialogTitle>
        <DialogDescription>
          Use sua conta do Google para marcar horários e acompanhar seus
          agendamentos.
        </DialogDescription>
      </DialogHeader>
      <Button
        variant="outline"
        size="lg"
        className="w-full gap-3"
        onClick={handleSignInWithGoogleClick}
        disabled={isRedirecting}
      >
        <Image src="/google.svg" alt="" width={18} height={18} />
        {isRedirecting ? "Abrindo o Google..." : "Continuar com o Google"}
      </Button>
    </DialogContent>
  )
}
