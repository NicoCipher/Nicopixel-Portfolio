'use client'
import { useEffect, useRef } from 'react'
import { mountAfterglow } from './afterglow'
import { mountStudio } from './sunset'

export function Motion() {
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = layer.current?.parentElement
    if (!root) return
    const stopStudio = mountStudio(root)
    const stopGlow = mountAfterglow(root)
    return () => {
      stopGlow?.()
      stopStudio()
    }
  }, [])
  return (
    <div ref={layer} id="transfer" aria-hidden="true">
      <canvas />
    </div>
  )
}
