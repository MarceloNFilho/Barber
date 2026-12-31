"use server"

import { z } from "zod"
import { findBarbershopSuggestions } from "./server/queries"

const MAX_TERM_LENGTH = 80

const termSchema = z
  .string()
  .trim()
  .transform((term) => term.slice(0, MAX_TERM_LENGTH))

export async function searchBarbershops(input: string) {
  const term = termSchema.parse(input)
  return term ? findBarbershopSuggestions(term) : []
}
