export interface QuickSearchOption {
  title: string
  // Nome do serviço no cadastro, quando é diferente do rótulo do atalho.
  service?: string
}

export const quickSearchOptions: QuickSearchOption[] = [
  { title: "Cabelo" },
  { title: "Barba" },
  { title: "Acabamento", service: "Pezinho" },
  { title: "Sobrancelha" },
  { title: "Massagem" },
  { title: "Hidratação" },
]

export const getServiceTerm = ({ title, service }: QuickSearchOption) =>
  service ?? title

export function getQuickSearchHref(option: QuickSearchOption) {
  return `/barbershops?service=${encodeURIComponent(getServiceTerm(option))}`
}

export function matchesService(name: string, term: string) {
  return name
    .toLocaleLowerCase("pt-BR")
    .includes(term.toLocaleLowerCase("pt-BR"))
}
