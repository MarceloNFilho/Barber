import { Title } from "@/components/ui/title"
import { Search } from "@/features/barbershops"
import { listBarbershopOffers } from "@/features/barbershops/server/queries"
import { AvailabilityPreload, BarbershopExplorer } from "@/features/bookings"
import {
  listConcludedBookings,
  listConfirmedBookings,
} from "@/features/bookings/server/queries"
import { getCurrentUser } from "@/server/session"
import { Suspense } from "react"
import { BookingInvite } from "./_components/booking-invite"
import { HomeBanner } from "./_components/home-banner"
import { NextBooking } from "./_components/next-booking"

export default async function HomePage() {
  const [user, barbershops, confirmedBookings, concludedBookings] =
    await Promise.all([
      getCurrentUser(),
      listBarbershopOffers(),
      listConfirmedBookings(),
      listConcludedBookings(),
    ])
  const firstName = user?.name?.split(" ")[0]
  const [nextBooking] = confirmedBookings
  const [lastBooking] = concludedBookings

  return (
    <>
      <AvailabilityPreload />
      <HomeBanner
        title={firstName ? `Olá, ${firstName}` : "Reserve seu horário"}
      >
        {nextBooking ? (
          <NextBooking
            booking={nextBooking}
            bookingCount={confirmedBookings.length}
          />
        ) : (
          <BookingInvite isSignedIn={!!user} lastBooking={lastBooking} />
        )}
      </HomeBanner>

      <div className="page pb-16 lg:pb-24">
        <div className="mb-8 lg:hidden">
          <Suspense>
            <Search />
          </Suspense>
        </div>
        <section>
          <Suspense>
            <BarbershopExplorer
              barbershops={barbershops}
              heading={<Title label="Barbearias" />}
            />
          </Suspense>
        </section>
      </div>
    </>
  )
}
