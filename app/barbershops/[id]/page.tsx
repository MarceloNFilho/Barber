import { BarbershopInfos } from "@/app/_components/barbershop-infos"
import { FirstFreeTime } from "@/app/_components/first-free-time"
import { MapLink } from "@/app/_components/map-link"
import { ServiceItem } from "@/app/_components/service-item"
import { Title } from "@/app/_components/title"
import { matchesService } from "@/app/_constants/quick-search-options"
import { parseTime, TIME_PARAM } from "@/app/_helpers/time-slots"
import { db } from "@/app/_lib/prisma"
import { ChevronLeftIcon } from "lucide-react"
import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"

interface BarbershopPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{
    service?: string
    title?: string
    hora?: string
  }>
}

const getBarbershop = cache((id: string) =>
  db.barbershop.findUnique({
    where: {
      id,
    },
    include: {
      services: true,
    },
  }),
)

export async function generateMetadata({
  params,
}: BarbershopPageProps): Promise<Metadata> {
  const barbershop = await getBarbershop((await params).id)
  return { title: barbershop?.name }
}

export default async function BarbershopPage({
  params,
  searchParams,
}: BarbershopPageProps) {
  const [{ id }, { service: filteredService, title, hora }] = await Promise.all([
    params,
    searchParams,
  ])
  const barbershop = await getBarbershop(id)

  if (!barbershop) {
    return notFound()
  }

  const time = parseTime(hora)
  const isFiltered = ({ name }: { name: string }) =>
    !!filteredService && matchesService(name, filteredService)

  // O serviço que o cliente filtrou na lista vem primeiro.
  const services = [
    ...barbershop.services.filter(isFiltered),
    ...barbershop.services.filter((service) => !isFiltered(service)),
  ]

  return (
    <div className="page relative isolate pb-16 pt-2 lg:pb-24 lg:pt-8">
      {/* A luz da própria foto ao fundo: cada barbearia tem o seu clima. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-screen -translate-x-1/2 overflow-hidden [mask-image:linear-gradient(black,transparent)]"
      >
        <Image
          src={barbershop.imageUrl}
          alt=""
          fill
          sizes="64px"
          className="scale-125 object-cover opacity-40 blur-3xl"
        />
      </div>

      <Link
        href={{
          pathname: "/barbershops",
          query: {
            ...(title && { title }),
            ...(filteredService && { service: filteredService }),
            ...(time && { [TIME_PARAM]: time }),
          },
        }}
        className="-ml-1.5 inline-flex min-h-11 items-center gap-1 pr-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeftIcon size={20} strokeWidth={1.5} />
        Barbearias
      </Link>

      <div className="mt-2 grid gap-x-16 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr]">
        <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-secondary max-lg:mb-6 md:max-lg:aspect-[2/1] lg:col-start-2 lg:row-start-1 lg:aspect-[4/3]">
          <Image
            src={barbershop.imageUrl}
            alt={`Foto da ${barbershop.name}`}
            fill
            priority
            sizes="(min-width: 1024px) 380px, 100vw"
            className="object-cover brightness-90 saturate-[0.8]"
          />
        </div>

        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <h1 className="type-title lg:text-[4rem]">{barbershop.name}</h1>
          <p className="mt-1 text-lg text-muted-foreground">
            <MapLink barbershop={barbershop} />
          </p>
          {!time && (
            <p className="mt-1 min-h-7 text-lg text-muted-foreground">
              <FirstFreeTime barbershopId={barbershop.id} />
            </p>
          )}

          <section className="mt-10 lg:mt-12">
            <Title
              label={time ? `Escolha o serviço para as ${time}` : "Serviços"}
            />
            <ul className="mt-4 border-b">
              {services.map((service) => (
                <ServiceItem
                  key={service.id}
                  service={JSON.parse(JSON.stringify(service))}
                  time={time}
                  isHighlighted={isFiltered(service)}
                  barbershop={{
                    id: barbershop.id,
                    name: barbershop.name,
                    address: barbershop.address,
                  }}
                />
              ))}
            </ul>
          </section>
        </div>

        <aside className="mt-12 lg:col-start-2 lg:row-start-2 lg:mt-10">
          <BarbershopInfos barbershop={barbershop} />
        </aside>
      </div>
    </div>
  )
}
