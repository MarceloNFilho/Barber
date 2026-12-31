import { SignInPrompt } from "@/features/account"
import { type Booking, BookAgainButton } from "@/features/bookings"

interface BookingInviteProps {
  isSignedIn: boolean
  lastBooking: Booking | undefined
}

function getMessage({ isSignedIn, lastBooking }: BookingInviteProps) {
  if (!isSignedIn) {
    return "Escolha a barbearia e a hora. Entre para acompanhar seus agendamentos."
  }
  if (!lastBooking) {
    return "Você ainda não tem horário marcado. Escolha a barbearia e a hora."
  }
  const { service, barbershop } = lastBooking
  return `Você não tem horário marcado. Da última vez foi ${service.name} em ${barbershop.name}.`
}

export function BookingInvite(props: BookingInviteProps) {
  const { isSignedIn, lastBooking } = props

  return (
    <>
      <p className="mt-3 max-w-[38ch] text-lg leading-snug text-foreground/80">
        {getMessage(props)}
      </p>
      {!isSignedIn && (
        <div className="mt-6">
          <SignInPrompt />
        </div>
      )}
      {lastBooking && (
        <div className="mt-6">
          <BookAgainButton
            service={lastBooking.service}
            barbershop={lastBooking.barbershop}
          />
        </div>
      )}
    </>
  )
}
