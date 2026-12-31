import "server-only"

import {
  type CatalogShop,
  findCatalogService,
  getCatalog,
} from "@/features/barbershops/server/catalog"
import { db } from "@/server/db"
import { addDays, getShopDay, toShopDate } from "@/lib/shop-time"
import type {
  DayAvailability,
  ServiceAvailability,
} from "../domain/availability"
import {
  getDayTimes,
  getFreeTimes,
  getNextOpenDay,
  toStartDate,
} from "../domain/time-slots"

function listBusyPeriods(day: string, professionalIds?: string[]) {
  return db.booking.findMany({
    where: {
      status: "CONFIRMED",
      startsAt: { gte: toShopDate(day, 0), lt: toShopDate(addDays(day, 1), 0) },
      professionalId: professionalIds && { in: professionalIds },
    },
    select: { professionalId: true, startsAt: true, endsAt: true },
  })
}

const toShopRequest = ({ services, schedule }: CatalogShop) => ({
  ...schedule,
  durationInMinutes: Math.min(
    ...services.map(({ durationInMinutes }) => durationInMinutes),
  ),
})

export async function getDayAvailability(): Promise<DayAvailability> {
  const now = new Date()
  const shops = (await getCatalog())
    .filter(({ services }) => services.length > 0)
    .map((shop) => ({ id: shop.id, ...toShopRequest(shop) }))
  const day = getNextOpenDay(shops, now)
  const busyPeriods = await listBusyPeriods(day)

  const timeline = [
    ...new Set(shops.flatMap((shop) => getDayTimes({ ...shop, day }))),
  ].sort()

  return {
    day,
    dayLabel: day === getShopDay(now) ? "hoje" : "amanhã",
    timeline,
    openTimes: timeline.filter((time) => toStartDate(day, time) > now),
    freeTimesByShop: Object.fromEntries(
      shops.map((shop) => [
        shop.id,
        getFreeTimes({ ...shop, day, busyPeriods, now }),
      ]),
    ),
  }
}

export async function getServiceAvailability(
  serviceId: string,
  requestedDay?: string,
): Promise<ServiceAvailability | null> {
  const service = await findCatalogService(serviceId)
  if (!service) return null

  const { schedule, durationInMinutes } = service
  const now = new Date()
  const request = { ...schedule, durationInMinutes }
  const day = requestedDay ?? getNextOpenDay([request], now)
  const busyPeriods = await listBusyPeriods(day, schedule.professionalIds)

  return { day, freeTimes: getFreeTimes({ ...request, day, busyPeriods, now }) }
}
