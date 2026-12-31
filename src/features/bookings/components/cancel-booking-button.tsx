"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { type MouseEvent, useState } from "react"
import { toast } from "sonner"
import { cancelBooking } from "../actions"
import type { CancelBookingError } from "../domain/types"

const FAILURE_MESSAGE = "Não foi possível cancelar. Tente novamente."

const ERROR_MESSAGES: Record<CancelBookingError, string> = {
  "not-found": "Essa reserva não está mais ativa.",
  "too-late": "O horário já chegou, então não dá mais para cancelar.",
}

interface CancelBookingButtonProps {
  bookingId: string
  onCancelled: () => void
}

export function CancelBookingButton({
  bookingId,
  onCancelled,
}: CancelBookingButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  async function handleCancelClick(event: MouseEvent) {
    event.preventDefault()
    setIsCancelling(true)
    try {
      const result = await cancelBooking(bookingId)
      if (!result.ok) {
        toast.error(ERROR_MESSAGES[result.code])
        return
      }
      setIsOpen(false)
      onCancelled()
      toast.success("Reserva cancelada")
    } catch (error) {
      console.error(error)
      toast.error(FAILURE_MESSAGE)
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="lg" className="flex-1 text-destructive">
          Cancelar reserva
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar esta reserva?</AlertDialogTitle>
          <AlertDialogDescription>
            O horário volta a ficar livre para outros clientes. Isso não pode
            ser desfeito.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="px-3" disabled={isCancelling}>
            Manter reserva
          </AlertDialogCancel>
          <AlertDialogAction
            className={cn(buttonVariants({ variant: "destructive" }), "px-3")}
            onClick={handleCancelClick}
            disabled={isCancelling}
          >
            {isCancelling ? "Cancelando..." : "Cancelar reserva"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
