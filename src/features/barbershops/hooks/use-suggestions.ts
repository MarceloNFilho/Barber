import { useEffect, useRef, useState } from "react"
import { searchBarbershops } from "../actions"
import type { BarbershopSuggestion } from "../domain/types"

const DELAY_IN_MS = 200
const FIELD_INDEX = -1

export function useSuggestions() {
  const [suggestions, setSuggestions] = useState<BarbershopSuggestion[]>([])
  const [activeIndex, setActiveIndex] = useState(FIELD_INDEX)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latestTerm = useRef("")

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  function show(results: BarbershopSuggestion[]) {
    setSuggestions(results)
    setActiveIndex(FIELD_INDEX)
  }

  function close() {
    clearTimeout(timeoutRef.current)
    latestTerm.current = ""
    show([])
  }

  function load(value: string) {
    const term = value.trim()
    if (!term) return close()

    clearTimeout(timeoutRef.current)
    latestTerm.current = term
    timeoutRef.current = setTimeout(async () => {
      try {
        const results = await searchBarbershops(term)
        if (latestTerm.current === term) show(results)
      } catch (error) {
        console.error(error)
      }
    }, DELAY_IN_MS)
  }

  function move(step: 1 | -1) {
    const count = suggestions.length + 1
    setActiveIndex((index) => ((index + 1 + step + count) % count) - 1)
  }

  return {
    suggestions,
    activeIndex,
    active: suggestions[activeIndex],
    isOpen: suggestions.length > 0,
    setActiveIndex,
    close,
    load,
    move,
  }
}
