import Link from "next/link"
import { TicketNotice } from "@/components/ui/ticket-notice"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="page pt-10 pb-20 lg:pt-16">
      <TicketNotice
        mark="404"
        titleAs="h1"
        title="Página não encontrada"
        description="O endereço pode ter mudado ou a barbearia não está mais aqui."
        action={
          <Link href="/" className={buttonVariants()}>
            Voltar ao início
          </Link>
        }
      />
    </div>
  )
}
