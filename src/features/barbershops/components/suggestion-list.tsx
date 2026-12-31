import { cn } from "@/lib/utils"
import Image from "next/image"
import type { BarbershopSuggestion } from "../domain/types"

interface SuggestionListProps {
  id: string
  suggestions: BarbershopSuggestion[]
  activeIndex: number
  onHover: (index: number) => void
  onSelect: (barbershopId: string) => void
}

export const getSuggestionId = (listId: string, index: number) =>
  `${listId}-${index}`

export function SuggestionList({
  id,
  suggestions,
  activeIndex,
  onHover,
  onSelect,
}: SuggestionListProps) {
  return (
    <ul
      id={id}
      role="listbox"
      aria-label="Barbearias encontradas"
      className="absolute inset-x-0 top-full z-50 mt-2 animate-in overflow-hidden rounded-lg border bg-popover p-1.5 duration-150 fade-in-0"
    >
      {suggestions.map((barbershop, index) => (
        <li
          key={barbershop.id}
          id={getSuggestionId(id, index)}
          role="option"
          aria-selected={index === activeIndex}
          onMouseDown={(event) => event.preventDefault()}
          onMouseMove={() => onHover(index)}
          onClick={() => onSelect(barbershop.id)}
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-md p-2",
            index === activeIndex && "bg-accent",
          )}
        >
          <Image
            src={barbershop.imageUrl}
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-sm object-cover"
          />
          <span className="min-w-0">
            <span className="block truncate font-medium">
              {barbershop.name}
            </span>
            <span className="block truncate text-sm text-muted-foreground">
              {barbershop.address}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
