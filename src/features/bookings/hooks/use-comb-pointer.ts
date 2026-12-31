import { type PointerEvent, useRef, useState } from "react"

const DRAG_THRESHOLD_IN_PX = 6

type Touch = "none" | "dragging" | { startX: number }

interface CombPointerOptions {
  isEnabled: boolean
  length: number
  onSelect: (index: number) => void
}

export function useCombPointer({
  isEnabled,
  length,
  onSelect,
}: CombPointerOptions) {
  const touch = useRef<Touch>("none")
  const [hoveredIndex, setHoveredIndex] = useState<number>()

  function getIndex({ currentTarget, clientX }: PointerEvent) {
    const { left, width } = currentTarget.getBoundingClientRect()
    const index = Math.floor(((clientX - left) / width) * length)
    return Math.min(Math.max(index, 0), length - 1)
  }

  function onPointerDown(event: PointerEvent) {
    if (!isEnabled || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    if (event.pointerType === "mouse") onSelect(getIndex(event))
    else touch.current = { startX: event.clientX }
  }

  function onPointerMove(event: PointerEvent) {
    if (!isEnabled) return

    if (event.pointerType === "mouse") {
      setHoveredIndex(getIndex(event))
      if (event.buttons === 1) onSelect(getIndex(event))
      return
    }
    if (touch.current === "none") return
    if (touch.current !== "dragging") {
      const distance = Math.abs(event.clientX - touch.current.startX)
      if (distance < DRAG_THRESHOLD_IN_PX) return
      touch.current = "dragging"
    }
    onSelect(getIndex(event))
  }

  function onPointerUp(event: PointerEvent) {
    if (touch.current !== "none") onSelect(getIndex(event))
    touch.current = "none"
  }

  return {
    hoveredIndex,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: () => {
        touch.current = "none"
      },
      onPointerLeave: () => setHoveredIndex(undefined),
    },
  }
}
