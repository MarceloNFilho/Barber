import { useEffect, useState } from "react"
import { fetchServiceAvailability } from "../api"

type FreeTimes =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; day: string; times: string[] }

export function useServiceFreeTimes(
  serviceId: string,
  day: string | undefined,
) {
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<{ key: string; value: FreeTimes }>()
  const key = [serviceId, day, attempt].join("|")

  useEffect(() => {
    const controller = new AbortController()

    fetchServiceAvailability(serviceId, day, controller.signal)
      .then((availability) =>
        setAnswer({
          key,
          value: {
            status: "ready",
            day: availability.day,
            times: availability.freeTimes,
          },
        }),
      )
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error(error)
        setAnswer({ key, value: { status: "error" } })
      })

    return () => controller.abort()
  }, [serviceId, day, key])

  const freeTimes: FreeTimes =
    answer?.key === key ? answer.value : { status: "loading" }

  return { freeTimes, reload: () => setAttempt((count) => count + 1) }
}
