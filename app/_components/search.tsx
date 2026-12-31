"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { SearchIcon } from "lucide-react"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { KeyboardEvent, useEffect, useId, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { searchBarbershops } from "../_actions/search-barbershops"
import { cn } from "../_lib/utils"
import { Button } from "./ui/button"
import { Form, FormControl, FormField, FormItem, FormMessage } from "./ui/form"
import { Input } from "./ui/input"

const SUGGESTIONS_DELAY_IN_MS = 200

const formSchema = z.object({
  title: z.string().trim().min(1, {
    message: "Digite algo para buscar.",
  }),
})

type Suggestions = Awaited<ReturnType<typeof searchBarbershops>>

export function Search() {
  const router = useRouter()
  const currentTitle = useSearchParams().get("title") ?? ""
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: currentTitle,
    },
  })
  const { reset } = form

  const listId = useId()
  const [suggestions, setSuggestions] = useState<Suggestions>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latestQuery = useRef("")
  const isOpen = suggestions.length > 0

  useEffect(() => {
    reset({ title: currentTitle })
  }, [currentTitle, reset])

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  function closeSuggestions() {
    clearTimeout(timeoutRef.current)
    latestQuery.current = ""
    setSuggestions([])
    setActiveIndex(-1)
  }

  function loadSuggestions(value: string) {
    const query = value.trim()
    if (!query) return closeSuggestions()

    clearTimeout(timeoutRef.current)
    latestQuery.current = query
    timeoutRef.current = setTimeout(async () => {
      try {
        const results = await searchBarbershops(query)
        // O cliente pode ter continuado a digitar ou saído do campo.
        if (latestQuery.current !== query) return
        setSuggestions(results)
        setActiveIndex(-1)
      } catch (error) {
        // As sugestões são um atalho; a busca funciona sem elas.
        console.error(error)
      }
    }, SUGGESTIONS_DELAY_IN_MS)
  }

  function openBarbershop(id: string) {
    closeSuggestions()
    router.push(`/barbershops/${id}`)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!isOpen || event.nativeEvent.isComposing) return

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      // A posição -1 é o próprio campo.
      const count = suggestions.length + 1
      setActiveIndex((index) => ((index + 1 + step + count) % count) - 1)
    } else if (event.key === "Enter" && suggestions[activeIndex]) {
      event.preventDefault()
      openBarbershop(suggestions[activeIndex].id)
    } else if (event.key === "Escape") {
      event.preventDefault()
      closeSuggestions()
    }
  }

  function handleSubmit(data: z.infer<typeof formSchema>) {
    closeSuggestions()
    router.push(`/barbershops?title=${encodeURIComponent(data.title)}`)
  }

  return (
    <Form {...form}>
      <form role="search" onSubmit={form.handleSubmit(handleSubmit)}>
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
                      activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
                    }
                    className="pr-12"
                    onKeyDown={handleKeyDown}
                    {...field}
                    onChange={(event) => {
                      field.onChange(event)
                      loadSuggestions(event.target.value)
                    }}
                    onBlur={() => {
                      field.onBlur()
                      closeSuggestions()
                    }}
                  />
                </FormControl>
                <Button
                  type="submit"
                  size="icon"
                  variant="ghost"
                  aria-label="Buscar"
                  className="absolute right-0 top-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
                >
                  <SearchIcon size={18} strokeWidth={1.75} />
                </Button>

                {isOpen && (
                  <ul
                    id={listId}
                    role="listbox"
                    aria-label="Barbearias encontradas"
                    className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-lg border bg-popover p-1.5 duration-150 animate-in fade-in-0"
                  >
                    {suggestions.map((barbershop, index) => (
                      <li
                        key={barbershop.id}
                        id={`${listId}-${index}`}
                        role="option"
                        aria-selected={index === activeIndex}
                        // Mantém o foco no campo para o clique não fechar a lista antes.
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseMove={() => setActiveIndex(index)}
                        onClick={() => openBarbershop(barbershop.id)}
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
