import { useSyncExternalStore } from "react"

const noop = () => () => {}

// Falso no servidor e na hidratação. Serve para o que depende do fuso ou do
// relógio do cliente.
export function useIsBrowser() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
}
