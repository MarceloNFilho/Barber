import { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { BarbershopExplorer } from "../_components/barbershop-explorer"
import { Search } from "../_components/search"
import { TicketNotice } from "../_components/ticket-notice"
import { buttonVariants } from "../_components/ui/button"
import { getExplorerBarbershops } from "../_data/get-explorer-barbershops"

export const metadata: Metadata = { title: "Barbearias" }

interface BarberShopsPageProps {
  searchParams: Promise<{ title?: string }>
}

export default async function BarberShopsPage({
  searchParams,
}: BarberShopsPageProps) {
  const { title } = await searchParams
  const barbershops = await getExplorerBarbershops(title)
  const heading = (
    <h1 className="type-title min-w-0 wrap-break-word">
      {title ? `“${title}”` : "Barbearias"}
    </h1>
  )

  return (
    <div className="page pt-6 pb-16 lg:pt-12 lg:pb-24">
      <div className="mb-8 lg:hidden">
        <Suspense>
          <Search />
        </Suspense>
      </div>

      {barbershops.length > 0 ? (
        <Suspense>
          <BarbershopExplorer
            barbershops={barbershops}
            heading={
              <>
                {heading}
                <h2 className="sr-only">Resultados</h2>
              </>
            }
          />
        </Suspense>
      ) : (
        <>
          {heading}
          <div className="mt-6 lg:mt-10">
            <TicketNotice
              mark="0"
              title="Nenhuma barbearia encontrada"
              description="Confira o nome digitado ou veja a lista completa."
              action={
                <Link href="/barbershops" className={buttonVariants()}>
                  Ver todas
                </Link>
              }
            />
          </div>
        </>
      )}
    </div>
  )
}
