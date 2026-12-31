import { getServerSession } from "next-auth"
import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { BarbershopExplorer } from "./_components/barbershop-explorer"
import { BookAgainButton } from "./_components/book-again-button"
import { BookingItem } from "./_components/booking-item"
import { Countdown } from "./_components/countdown"
import { LocalDate } from "./_components/local-date"
import { Search } from "./_components/search"
import { SignInPrompt } from "./_components/sign-in-prompt"
import { Title } from "./_components/title"
import { getConcludedBookings } from "./_data/get-concluded-bookings"
import { getConfirmedBookings } from "./_data/get-confirmed-bookings"
import { getExplorerBarbershops } from "./_data/get-explorer-barbershops"
import { authOptions } from "./_lib/auth"

export default async function Home() {
  const [session, barbershops, confirmedBookings, concludedBookings] =
    await Promise.all([
      getServerSession(authOptions),
      getExplorerBarbershops(),
      getConfirmedBookings(),
      getConcludedBookings(),
    ])
  const firstName = session?.user?.name?.split(" ")[0]
  const nextBooking = confirmedBookings[0]
  const lastService = concludedBookings[0]?.service

  return (
    <>
      {/* O banner sobe por trás do cabeçalho; as margens têm a altura dele. */}
      <section className="relative isolate -mt-[69px] lg:-mt-[81px]">
        <div className="banner-photo absolute inset-x-0 top-10 -z-10 h-[320px] lg:bottom-0 lg:left-[14%] lg:top-0 lg:h-auto">
          <Image
            src="/hero.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 86vw, 210vw"
            className="object-cover object-[56%_30%] lg:object-[50%_18%]"
          />
        </div>

        <div className="page flex min-h-[420px] flex-col justify-end pb-8 pt-[212px] lg:min-h-[500px] lg:pb-12 lg:pt-28">
          <p className="text-foreground/80">
            <LocalDate value={new Date()} format="full" />
          </p>
          <h1 className="type-banner mt-2">
            {firstName ? `Olá, ${firstName}` : "Reserve seu horário"}
          </h1>

          {nextBooking ? (
            <>
              <div className="mt-6 flex items-center gap-5 lg:mt-8 lg:gap-7">
                <p className="type-hour shrink-0 text-[3.75rem] text-primary lg:text-[5.5rem]">
                  <LocalDate value={nextBooking.date} format="time" />
                </p>
                <div className="min-w-0 max-w-[30ch] leading-snug">
                  <p className="type-item">
                    <span className="inline-block first-letter:uppercase">
                      <LocalDate value={nextBooking.date} format="relative" />
                    </span>
                  </p>
                  <p className="mt-0.5 text-foreground/80">
                    {nextBooking.service.name} em{" "}
                    {nextBooking.service.barbershop.name}
                  </p>
                  <p className="mt-0.5 text-foreground/80">
                    <Countdown date={nextBooking.date} />
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 lg:mt-8">
                <BookingItem
                  variant="button"
                  booking={JSON.parse(JSON.stringify(nextBooking))}
                />
                {confirmedBookings.length > 1 && (
                  <Link
                    href="/bookings"
                    className="flex min-h-11 items-center font-medium underline decoration-foreground/40 underline-offset-[6px] hover:decoration-foreground"
                  >
                    Ver os {confirmedBookings.length} agendamentos
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="mt-3 max-w-[38ch] text-lg leading-snug text-foreground/80">
                {!session?.user
                  ? "Escolha a barbearia e a hora. Entre para acompanhar seus agendamentos."
                  : lastService
                    ? `Você não tem horário marcado. Da última vez foi ${lastService.name} em ${lastService.barbershop.name}.`
                    : "Você ainda não tem horário marcado. Escolha a barbearia e a hora."}
              </p>
              {!session?.user && (
                <div className="mt-6">
                  <SignInPrompt />
                </div>
              )}
              {lastService && (
                <div className="mt-6">
                  <BookAgainButton
                    service={{
                      id: lastService.id,
                      name: lastService.name,
                      price: String(lastService.price),
                    }}
                    barbershop={{
                      id: lastService.barbershop.id,
                      name: lastService.barbershop.name,
                      address: lastService.barbershop.address,
                    }}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </section>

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
