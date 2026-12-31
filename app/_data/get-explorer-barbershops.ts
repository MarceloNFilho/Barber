import { ExplorerBarbershop } from "../_components/barbershop-explorer"
import { db } from "../_lib/prisma"

export async function getExplorerBarbershops(
  title?: string,
): Promise<ExplorerBarbershop[]> {
  const barbershops = await db.barbershop.findMany({
    where: title ? { name: { contains: title, mode: "insensitive" } } : {},
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      address: true,
      imageUrl: true,
      services: { select: { name: true, price: true } },
    },
  })

  return barbershops.map((barbershop) => ({
    ...barbershop,
    services: barbershop.services.map(({ name, price }) => ({
      name,
      price: Number(price),
    })),
  }))
}
