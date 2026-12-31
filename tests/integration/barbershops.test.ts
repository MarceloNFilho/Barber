import { beforeEach, describe, expect, it, vi } from "vitest"
import { searchBarbershops } from "@/features/barbershops/actions"
import { listBarbershopOffers } from "@/features/barbershops/server/queries"
import { db } from "@/server/db"
import { clearDatabase, createShop } from "../support/fixtures"

vi.mock("next/cache", () => ({
  unstable_cache: (read: unknown) => read,
}))

beforeEach(async () => {
  await clearDatabase(db)
  for (const name of ["Tesoura", "Navalha", "Velha Navalha"]) {
    await createShop(db, name, [{ name: "Barba", price: 39.9 }])
  }
})

describe("barbershops", () => {
  it("lists in alphabetical order with prices as numbers", async () => {
    const shops = await listBarbershopOffers()
    expect(shops.map(({ name }) => name)).toEqual([
      "Navalha",
      "Tesoura",
      "Velha Navalha",
    ])
    expect(shops[0]?.services).toEqual([{ name: "Barba", price: 39.9 }])
  })

  it("filters by part of the name, ignoring case", async () => {
    expect(await listBarbershopOffers("NAVALHA")).toHaveLength(2)
  })

  it("suggests at most five shops", async () => {
    for (let index = 0; index < 5; index++) {
      await createShop(db, `Navalha ${index}`, [])
    }
    expect(await searchBarbershops("navalha")).toHaveLength(5)
  })

  it("suggests nothing for an empty search", async () => {
    expect(await searchBarbershops("   ")).toEqual([])
  })
})
