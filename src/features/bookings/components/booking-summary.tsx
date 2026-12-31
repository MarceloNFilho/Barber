import { type Barbershop, MapLink, type Service } from "@/features/barbershops"
import { formatCurrency } from "@/lib/format-currency"
import { LocalDate } from "@/components/ui/local-date"

interface BookingSummaryProps {
  service: Pick<Service, "name" | "price">
  barbershop: Pick<Barbershop, "name" | "address">
  selectedDate: Date
}

export function BookingSummary({
  service,
  barbershop,
  selectedDate,
}: BookingSummaryProps) {
  const rows = [
    { label: "Data", value: <LocalDate value={selectedDate} format="full" /> },
    {
      label: "Horário",
      value: <LocalDate value={selectedDate} format="time" />,
    },
    { label: "Serviço", value: service.name },
    { label: "Barbearia", value: barbershop.name },
    {
      label: "Endereço",
      value: <MapLink barbershop={barbershop} className="-my-2.5" />,
    },
    { label: "Valor", value: formatCurrency(service.price) },
  ]

  return (
    <dl className="border-b">
      {rows.map(({ label, value }) => (
        <div
          key={label}
          className="flex justify-between gap-6 border-t py-3.5 first:border-t-0"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
