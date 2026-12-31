import { beforeEach, describe, expect, it } from "vitest"
import { searchBarbershops } from "@/app/_actions/search-barbershops"
import { getExplorerBarbershops } from "@/app/_data/get-explorer-barbershops"
import { db } from "@/app/_lib/prisma"
import { clearDatabase, createShop } from "../support/fixtures"

beforeEach(async () => {
  await clearDatabase(db)
  for (const name of ["Tesoura", "Navalha", "Velha Navalha"]) {
    await createShop(db, name, [{ name: "Barba", price: 39.9 }])
  }
})

describe("barbershops", () => {
  it("lists in alphabetical order with prices as numbers", async () => {
    const shops = await getExplorerBarbershops()
    expect(shops.map(({ name }) => name)).toEqual([
      "Navalha",
      "Tesoura",
      "Velha Navalha",
    ])
    expect(shops[0].services).toEqual([{ name: "Barba", price: 39.9 }])
  })

  it("filters by part of the name, ignoring case", async () => {
    expect(await getExplorerBarbershops("NAVALHA")).toHaveLength(2)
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
