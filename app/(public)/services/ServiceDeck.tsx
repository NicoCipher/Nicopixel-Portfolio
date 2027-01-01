'use client'
import { useSwipe } from '@/components/ui/useSwipe'
import { useAutoAdvance } from '@/components/ui/useAutoAdvance'
import { useState } from 'react'
import Image from '@/components/ui/Artwork'
import Link from 'next/link'

export type Plate = { src: string; title: string; slug: string }

function Poster() {
  return (
    <figure className="svc-figure">
      <div className="svc-posters" aria-hidden="true">
        <div className="svc-poster">
          <div>
            <span>NICOPIXEL</span>
            <span>LAGOS · NG</span>
          </div>
          <b>
            AFTER
            <br />
            GLOW
          </b>
          <div>
            <span>
              DESIGN
              <br />
              EXHIBITION
            </span>
            <span>
              18:00
              <br />
              UNTIL LATE
            </span>
          </div>
        </div>
        <div className="svc-ticket">
          <strong>AFTERGLOW</strong>
          <span>ADMIT ONE</span>
          <i />
          <span>№ 0001</span>
        </div>
      </div>
      <figcaption>Afterglow · Poster & ticket concept</figcaption>
    </figure>
  )
}

export function ServiceDeck({
  plates,
  name,
  events,
  priority,
}: {
  plates: Plate[]
  name: string
  events: boolean
  priority: boolean
}) {
  const [index, setIndex] = useState(0)
  const deck = useAutoAdvance(plates.length, index, 5000, setIndex)
  const swipe = useSwipe((delta) => {
    if (plates.length > 1)
      setIndex((i) => (i + delta + plates.length) % plates.length)
  })
  if (!plates.length)
    return events ? (
      <Poster />
    ) : (
      <Link className="svc-empty" href="/work">
        Explore the portfolio ↗
      </Link>
    )
  const current = plates[index % plates.length]
  const change = (delta: number) =>
    setIndex((i) => (i + delta + plates.length) % plates.length)
  return (
    <figure ref={deck} className="svc-figure" aria-label={name + ' examples'}>
      <div className="svc-stack" {...swipe}>
        {Array.from({ length: Math.min(3, plates.length) }, (_, offset) => {
          const item = plates[(index + offset) % plates.length]
          return (
            <Link
              key={item.src}
              className={'svc-sheet sheet-' + offset}
              href={'/work/' + item.slug}
              tabIndex={offset ? -1 : 0}
              aria-hidden={!!offset}
              aria-label={'Open ' + item.title}
            >
              <Image
                src={item.src}
                alt={offset ? '' : item.title}
                fill
                sizes="(max-width:760px) 80vw, 44vw"
                priority={priority && offset === 0}
              />
            </Link>
          )
        })}
      </div>
      <figcaption>
        <Link href={'/work/' + current.slug}>{current.title} ↗</Link>
        {plates.length > 1 && (
          <div>
            <button
              onClick={() => change(-1)}
              aria-label={'Previous ' + name + ' example'}
            >
              ←
            </button>
            <span>
              {String(index + 1).padStart(2, '0')} /{' '}
              {String(plates.length).padStart(2, '0')}
            </span>
            <button
              onClick={() => change(1)}
              aria-label={'Next ' + name + ' example'}
            >
              →
            </button>
          </div>
        )}
      </figcaption>
    </figure>
  )
}
