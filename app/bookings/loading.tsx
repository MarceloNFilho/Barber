import { Skeleton } from "../_components/ui/skeleton"

export default function Loading() {
  return (
    <div className="page pb-24 pt-8 lg:pt-14" role="status">
      <span className="sr-only">Carregando agendamentos</span>
      <Skeleton className="h-10 w-64" />
      <Skeleton className="mt-10 h-32 rounded-lg" />
      <Skeleton className="mt-12 h-16" />
      <Skeleton className="mt-4 h-16" />
    </div>
  )
}
