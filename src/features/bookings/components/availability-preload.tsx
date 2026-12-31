import { preload } from "react-dom"
import { DAY_AVAILABILITY_URL } from "../api"

export function AvailabilityPreload() {
  preload(DAY_AVAILABILITY_URL, { as: "fetch", crossOrigin: "anonymous" })
  return null
}
