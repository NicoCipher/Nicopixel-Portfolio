'use client'
import { useEffect, useRef } from 'react'
import { mountStudio } from './sunset'

export function Motion() {
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = layer.current?.parentElement
    if (!root) return
    return mountStudio(root)
  }, [])
  return (
    <div ref={layer} id="transfer" aria-hidden="true">
      <canvas />
    </div>
  )
}
