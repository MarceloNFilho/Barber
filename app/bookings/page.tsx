import { Metadata } from "next"
import { getServerSession } from "next-auth"
import Link from "next/link"
import { BookingItem } from "../_components/booking-item"
import { SignInPrompt } from "../_components/sign-in-prompt"
import { TicketNotice } from "../_components/ticket-notice"
import { Title } from "../_components/title"
import { buttonVariants } from "../_components/ui/button"
import { getConcludedBookings } from "../_data/get-concluded-bookings"
import { getConfirmedBookings } from "../_data/get-confirmed-bookings"
import { authOptions } from "../_lib/auth"
import { cn } from "../_lib/utils"

export const metadata: Metadata = { title: "Agendamentos" }

export default async function Bookings() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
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
    getConfirmedBookings(),
    getConcludedBookings(),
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
            <BookingItem
              variant="next"
              booking={JSON.parse(JSON.stringify(nextBooking))}
            />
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
                    <BookingItem
                      booking={JSON.parse(JSON.stringify(booking))}
                    />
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
                  <BookingItem booking={JSON.parse(JSON.stringify(booking))} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
