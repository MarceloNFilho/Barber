import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { parseTime, TIME_PARAM } from "../domain/time-slots"

const SERVICE_PARAM = "service"
const URL_DELAY_IN_MS = 250

function setUrlParam(name: string, value: string | undefined) {
  const url = new URL(window.location.href)
  if (value) url.searchParams.set(name, value)
  else url.searchParams.delete(name)
  window.history.replaceState(null, "", url)
}

export function useExplorerFilters() {
  const searchParams = useSearchParams()
  const [time, setTime] = useState(() =>
    parseTime(searchParams.get(TIME_PARAM)),
  )

  useEffect(() => {
    const timeout = setTimeout(
      () => setUrlParam(TIME_PARAM, time),
      URL_DELAY_IN_MS,
    )
    return () => clearTimeout(timeout)
  }, [time])

  const listParams = new URLSearchParams(searchParams)
  if (time) listParams.set(TIME_PARAM, time)
  else listParams.delete(TIME_PARAM)

  return {
    service: searchParams.get(SERVICE_PARAM) ?? "",
    setService: (service: string) => setUrlParam(SERVICE_PARAM, service),
    time,
    setTime,
    listParams: listParams.toString(),
  }
}
