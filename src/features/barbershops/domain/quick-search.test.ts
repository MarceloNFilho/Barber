import { describe, expect, it } from "vitest"
import {
  getQuickSearchHref,
  getServiceTerm,
  matchesService,
  QUICK_SEARCH_OPTIONS,
} from "./quick-search"

describe("quick search", () => {
  it("matches part of the name, ignoring case", () => {
    expect(matchesService("Corte de Cabelo", "cabelo")).toBe(true)
    expect(matchesService("HIDRATAÇÃO", "Hidratação")).toBe(true)
    expect(matchesService("Barba", "Cabelo")).toBe(false)
  })

  it("searches Acabamento by the registered name", () => {
    const option = QUICK_SEARCH_OPTIONS.find(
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
