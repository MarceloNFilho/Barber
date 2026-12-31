import { Skeleton } from "@/app/_components/ui/skeleton"

export default function Loading() {
  return (
    <div className="page pb-24 pt-16 lg:pt-24" role="status">
      <span className="sr-only">Carregando barbearia</span>
      <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="aspect-[3/2] rounded-lg max-lg:mb-6 lg:order-last lg:aspect-[4/3]" />
        <div>
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="mt-4 h-5 w-1/2" />
          <div className="mt-14 space-y-6">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-[88px]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
