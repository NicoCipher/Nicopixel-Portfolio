'use client'
import { useRef, type TouchEvent } from 'react'

export function useSwipe(move: (direction: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart(e: TouchEvent) {
      const t = e.touches[0]
      start.current =
        e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
    },
    onTouchCancel() {
      start.current = null
    },
    onTouchEnd(e: TouchEvent) {
      const from = start.current
      start.current = null
      if (!from || e.touches.length) return
      const t = e.changedTouches[0]
      const dx = from.x - t.clientX
      if (
        Math.abs(dx) > 48 &&
        Math.abs(dx) > 1.6 * Math.abs(t.clientY - from.y)
      )
        move(dx > 0 ? 1 : -1)
    },
  }
}
