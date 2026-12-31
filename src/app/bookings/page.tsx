import { Metadata } from "next"
import { SignInPrompt } from "@/features/account"
import { BookingItem } from "@/features/bookings"
import {
  listConcludedBookings,
  listConfirmedBookings,
} from "@/features/bookings/server/queries"
import { getCurrentUser } from "@/server/session"
import Link from "next/link"
import { TicketNotice } from "@/components/ui/ticket-notice"
import { Title } from "@/components/ui/title"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Agendamentos" }

export default async function Bookings() {
  const user = await getCurrentUser()

  if (!user) {
    return (
      <div className="page pt-8 pb-16 lg:pt-14 lg:pb-24">
        <h1 className="type-title">Agendamentos</h1>
        <div className="mt-6 lg:mt-10">
          <TicketNotice
            mark="--:--"
            title="Entre na sua conta"
            description="Assim você vê, salva e cancela os seus horários."
            action={<SignInPrompt />}
          />
        </div>
      </div>
    )
  }

  const [confirmedBookings, concludedBookings] = await Promise.all([
    listConfirmedBookings(),
    listConcludedBookings(),
  ])
  const [nextBooking, ...laterBookings] = confirmedBookings
  const hasHistory = concludedBookings.length > 0

  return (
    <div className="page pt-8 pb-16 lg:pt-14 lg:pb-24">
      <h1 className="type-title">Agendamentos</h1>

      <div
        className={cn(
          "mt-6 grid gap-x-16 gap-y-14 lg:mt-10",
          hasHistory && "lg:grid-cols-[minmax(0,1fr)_380px]",
        )}
      >
        <div>
          {nextBooking ? (
            <BookingItem variant="next" booking={nextBooking} />
          ) : (
            <TicketNotice
              mark="--:--"
              title="Nenhum horário marcado"
              description="Escolha uma barbearia para reservar o próximo."
              action={
                <Link href="/barbershops" className={buttonVariants()}>
                  Ver barbearias
                </Link>
              }
            />
          )}

          {laterBookings.length > 0 && (
            <section className="mt-12">
              <Title label="Depois" />
              <ul className="mt-4 border-b">
                {laterBookings.map((booking) => (
                  <li key={booking.id} className="border-t">
                    <BookingItem booking={booking} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {hasHistory && (
          <section>
            <Title label="Finalizados" />
            <ul className="mt-4 border-b">
              {concludedBookings.map((booking) => (
                <li key={booking.id} className="border-t">
                  <BookingItem booking={booking} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
