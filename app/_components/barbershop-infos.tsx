import type { Barbershop } from "@/generated/prisma/client"
import { PhoneItem } from "./phone-item"
import { Title } from "./title"

interface BarbershopInfosProps {
  barbershop: Pick<Barbershop, "description" | "phones">
}

export function BarbershopInfos({ barbershop }: BarbershopInfosProps) {
  return (
    <div className="space-y-10">
      <section>
        <Title label="Contato" />
        <div className="mt-4 border-b">
          {barbershop.phones.map((phone, index) => (
            <PhoneItem key={index} phone={phone} />
          ))}
        </div>
      </section>

      <section>
        <Title label="Sobre nós" />
        <p className="mt-4 leading-relaxed text-muted-foreground">
          {barbershop.description}
        </p>
      </section>
    </div>
  )
}
