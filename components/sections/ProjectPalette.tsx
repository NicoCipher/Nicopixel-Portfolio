'use client'
import { useState } from 'react'
import { paletteFor } from '@/components/ui/Artwork'
import { trackEvent } from '@/lib/analytics'

export function ProjectPalette({ images }: { images: string[] }) {
  const [feedback, say] = useState('')
  const colours = Array.from(new Set(images.flatMap(paletteFor))).slice(0, 5)
  if (!colours.length) return null
  async function copy(hex: string) {
    try {
      await navigator.clipboard.writeText(hex)
      say(hex + ' copied')
      trackEvent('palette_copy', location.pathname)
    } catch {
      say('Select to copy ' + hex)
    }
  }
  return (
    <section className="project-palette" aria-label="Artwork colours">
      <div>
        <small>Artwork colours</small>
        <span role="status">{feedback || 'Tap a colour to copy'}</span>
      </div>
      <div className="palette-row">
        {colours.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => copy(hex)}
            aria-label={'Copy ' + hex}
          >
            <i style={{ backgroundColor: hex }} />
            {hex}
          </button>
        ))}
      </div>
    </section>
  )
}
