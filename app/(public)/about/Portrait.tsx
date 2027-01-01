'use client'
import Image from '@/components/ui/Artwork'
import { useState } from 'react'

export function Portrait({ src }: { src: string }) {
  const [position, setPosition] = useState(67)
  return (
    <figure className="to-print">
      <div className="to-photo">
        <Image
          src={src}
          alt="Taiwo Olumide, designer behind Nicopixel"
          fill
          priority
          sizes="(max-width:760px) 90vw,45vw"
        />
        <div
          className="to-ink"
          style={{ clipPath: 'inset(0 0 0 ' + position + '%)' }}
        >
          <Image src={src} alt="" fill sizes="(max-width:760px) 90vw,45vw" />
        </div>
        <div
          className="to-guide"
          style={{ left: position + '%' }}
          aria-hidden="true"
        >
          <span>↔</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(e.currentTarget.valueAsNumber)}
          aria-label="Reveal original portrait"
          aria-valuetext={position + '% original portrait'}
        />
      </div>
      <figcaption>
        <span>Portrait</span>
        <span>Drag to mix ↔</span>
        <span>Print</span>
      </figcaption>
    </figure>
  )
}
