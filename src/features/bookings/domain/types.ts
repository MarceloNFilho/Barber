import type { Barbershop, Service } from "@/features/barbershops"

export interface BookingRequest {
  service: Service
  barbershop: Barbershop
  time?: string
}

export interface Booking {
  id: string
  date: Date
  endsAt: Date
  service: Service
  barbershop: Barbershop & { phones: string[] }
}

export type CreateBookingError =
  "invalid-slot" | "past-slot" | "service-not-found" | "slot-taken"

export type CreateBookingResult =
  | { ok: true; startsAt: Date; endsAt: Date }
  | { ok: false; code: CreateBookingError }

export type CancelBookingError = "not-found" | "too-late"

export type CancelBookingResult =
  { ok: true } | { ok: false; code: CancelBookingError }
