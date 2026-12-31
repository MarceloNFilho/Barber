import "server-only"

import type {
  BarbershopDetails,
  BarbershopOffer,
  BarbershopSuggestion,
} from "../domain/types"
import { getCatalog } from "./catalog"

const MAX_SUGGESTIONS = 5

const toSearchable = (text: string) => text.toLocaleLowerCase("pt-BR")

async function findByName(term: string) {
  const searchable = toSearchable(term)
  const catalog = await getCatalog()
  return catalog.filter(({ name }) => toSearchable(name).includes(searchable))
}

export async function listBarbershopOffers(
  title = "",
): Promise<BarbershopOffer[]> {
  const barbershops = await findByName(title)
  return barbershops.map(({ id, name, address, imageUrl, services }) => ({
    id,
    name,
    address,
    imageUrl,
    services: services.map(({ name, price }) => ({ name, price })),
  }))
}

export async function getBarbershop(
  id: string,
): Promise<BarbershopDetails | null> {
  const catalog = await getCatalog()
  return catalog.find((barbershop) => barbershop.id === id) ?? null
}

export async function findBarbershopSuggestions(
  term: string,
): Promise<BarbershopSuggestion[]> {
  const barbershops = await findByName(term)
  return barbershops
    .slice(0, MAX_SUGGESTIONS)
    .map(({ id, name, address, imageUrl }) => ({ id, name, address, imageUrl }))
}
