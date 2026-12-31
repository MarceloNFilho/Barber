import { Skeleton } from "./_components/ui/skeleton"

export default function Loading() {
  return (
    <div className="page pt-6 pb-24 lg:pt-8" role="status">
      <span className="sr-only">Carregando</span>
      <Skeleton className="mt-24 h-5 w-56 lg:mt-36" />
      <Skeleton className="mt-3 h-12 w-72 lg:h-14 lg:w-96" />
      <Skeleton className="mt-8 h-20 w-80 lg:w-[480px]" />
      <div className="mt-12 grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(224px,1fr))] sm:gap-4">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-[200px] sm:h-[350px]" />
        ))}
      </div>
    </div>
  )
}
