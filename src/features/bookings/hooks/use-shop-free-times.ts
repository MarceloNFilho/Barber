import { useEffect, useState } from "react"
import { getShopBusyDates } from "../actions"
import { getFreeTimes } from "../domain/time-slots"

type FreeTimes =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; times: string[] }

export function useShopFreeTimes(barbershopId: string, day: Date) {
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<{ key: string; value: FreeTimes }>()
  const key = [barbershopId, day.getTime(), attempt].join("|")

  useEffect(() => {
    let isCurrent = true
    const settle = (value: FreeTimes) => {
      if (isCurrent) setAnswer({ key, value })
    }

    getShopBusyDates({ barbershopId, day })
      .then((busyDates) =>
        settle({ status: "ready", times: getFreeTimes(day, busyDates) }),
      )
      .catch((error) => {
        console.error(error)
        settle({ status: "error" })
      })

    return () => {
      isCurrent = false
    }
  }, [barbershopId, day, key])

  const freeTimes: FreeTimes =
    answer?.key === key ? answer.value : { status: "loading" }

  return { freeTimes, reload: () => setAttempt((count) => count + 1) }
}
