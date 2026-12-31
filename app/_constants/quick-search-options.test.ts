import { describe, expect, it } from "vitest"
import {
  getQuickSearchHref,
  getServiceTerm,
  matchesService,
  quickSearchOptions,
} from "./quick-search-options"

describe("quick search", () => {
  it("matches part of the name, ignoring case", () => {
    expect(matchesService("Corte de Cabelo", "cabelo")).toBe(true)
    expect(matchesService("HIDRATAÇÃO", "Hidratação")).toBe(true)
    expect(matchesService("Barba", "Cabelo")).toBe(false)
  })

  it("searches Acabamento by the registered name", () => {
    const option = quickSearchOptions.find(
      ({ title }) => title === "Acabamento",
    )
    expect(option && getServiceTerm(option)).toBe("Pezinho")
  })

  it("encodes accents in the address", () => {
    expect(getQuickSearchHref({ title: "Hidratação" })).toBe(
      "/barbershops?service=Hidrata%C3%A7%C3%A3o",
    )
  })
})
