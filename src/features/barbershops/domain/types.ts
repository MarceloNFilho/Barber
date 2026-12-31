export interface Barbershop {
  id: string
  name: string
  address: string
}

export interface BarbershopSuggestion extends Barbershop {
  imageUrl: string
}

export interface BarbershopOffer extends Barbershop {
  imageUrl: string
  services: { name: string; price: number }[]
}

export interface Service {
  id: string
  name: string
  price: number
}

export interface ServiceDetails extends Service {
  description: string
  imageUrl: string
}

export interface BarbershopDetails extends Barbershop {
  imageUrl: string
  description: string
  phones: string[]
  services: ServiceDetails[]
}

export interface OpeningHours {
  weekday: number
  opensAtMinutes: number
  closesAtMinutes: number
}

export interface ShopSchedule {
  openingHours: OpeningHours[]
  professionalIds: string[]
}
