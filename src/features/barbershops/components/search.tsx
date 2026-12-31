"use client"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { SearchIcon } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { type KeyboardEvent, useEffect, useId } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useSuggestions } from "../hooks/use-suggestions"
import { getSuggestionId, SuggestionList } from "./suggestion-list"

const searchSchema = z.object({
  title: z.string().trim().min(1, "Digite algo para buscar."),
})

type SearchValues = z.infer<typeof searchSchema>

export function Search() {
  const router = useRouter()
  const currentTitle = useSearchParams().get("title") ?? ""
  const form = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { title: currentTitle },
  })
  const { reset } = form
  const listId = useId()
  const { suggestions, activeIndex, active, isOpen, ...list } = useSuggestions()

  useEffect(() => {
    reset({ title: currentTitle })
  }, [currentTitle, reset])

  function openBarbershop(id: string) {
    list.close()
    router.push(`/barbershops/${id}`)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!isOpen || event.nativeEvent.isComposing) return

    if (event.key === "ArrowDown") list.move(1)
    else if (event.key === "ArrowUp") list.move(-1)
    else if (event.key === "Escape") list.close()
    else if (event.key === "Enter" && active) openBarbershop(active.id)
    else return

    event.preventDefault()
  }

  function handleValidSubmit({ title }: SearchValues) {
    list.close()
    router.push(`/barbershops?title=${encodeURIComponent(title)}`)
  }

  return (
    <Form {...form}>
      <form
        role="search"
        onSubmit={(event) => form.handleSubmit(handleValidSubmit)(event)}
      >
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <div className="relative">
                <FormControl>
                  <Input
                    aria-label="Buscar barbearia pelo nome"
                    placeholder="Buscar barbearia"
                    autoComplete="off"
                    enterKeyHint="search"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? listId : undefined}
                    aria-activedescendant={
                      active && getSuggestionId(listId, activeIndex)
                    }
                    className="pr-12"
                    onKeyDown={handleKeyDown}
                    {...field}
                    onChange={(event) => {
                      field.onChange(event)
                      list.load(event.target.value)
                    }}
                    onBlur={() => {
                      field.onBlur()
                      list.close()
                    }}
                  />
                </FormControl>
                <Button
                  type="submit"
                  size="icon"
                  variant="ghost"
                  aria-label="Buscar"
                  className="absolute top-0 right-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
                >
                  <SearchIcon size={18} strokeWidth={1.75} />
                </Button>

                {isOpen && (
                  <SuggestionList
                    id={listId}
                    suggestions={suggestions}
                    activeIndex={activeIndex}
                    onHover={list.setActiveIndex}
                    onSelect={openBarbershop}
                  />
                )}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
