'use client'
import { useAutoAdvance } from '@/components/ui/useAutoAdvance'
import { useState } from 'react'
import './story.css'

type Reason = { id: string; title: string; description: string | null }
type Testimonial = {
  id: string
  name: string
  role: string | null
  quote: string
}
type Props = {
  title: string
  subtitle: string
  reasons: Reason[]
  testimonials: Testimonial[]
}

function SunPrint() {
  return (
    <svg className="sun-print" viewBox="-200 -200 400 400" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        {Array.from({ length: 48 }, (_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-82"
            rx="57"
            ry="108"
            transform={'rotate(' + i * 7.5 + ')'}
          />
        ))}
      </g>
      <circle r="74" fill="var(--np-orange)" />
      <path
        fill="var(--np-plum)"
        transform="translate(-44 -44) scale(8)"
        d="M5 0h1v4h1V3h1V2h1V1h1v2H9v1H8v1h3v1H7v1h1v1h1v1h1v1H8V9H7V8H6v3H5V7H4v1H3v1H2v1H1V8h1V7h1V6H0V5h4V4H3V3H2V2H1V1h2v1h1v1h1Z"
      />
    </svg>
  )
}

function Voices({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0)
  const current = index % items.length
  const seconds = Math.max(
    9,
    2 + items[current].quote.trim().split(/\s+/).length / 3,
  )
  const section = useAutoAdvance(items.length, current, seconds * 1000, setIndex)
  const move = (step: number) =>
    setIndex((i) => (i + step + items.length) % items.length)
  return (
    <section
      id="testimonials"
      ref={section}
      className="np-voices"
      aria-labelledby="voice-heading"
    >
      <div className="voice-head">
        <h2 id="voice-heading">Client words</h2>
        {items.length > 1 && (
          <div>
            <span>
              {String(current + 1).padStart(2, '0')} /{' '}
              {String(items.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => {
                move(-1)
              }}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => {
                move(1)
              }}
            >
              →
            </button>
          </div>
        )}
      </div>
      <div className="voice-body">
        <svg viewBox="0 0 21 15" aria-hidden="true" fill="currentColor">
          <path id="quote-pixel" d="M9 0v3H6v2H4v2h5v8H0V5h2V3h2V1h2V0Z" />
          <use href="#quote-pixel" x="12" />
        </svg>
        <div aria-live="off" aria-atomic="true">
          {items.map((entry, i) => (
            <figure key={entry.id} aria-hidden={i !== current}>
              <blockquote>{entry.quote}</blockquote>
              <figcaption>
                {entry.name}
                {entry.role && <span>{entry.role}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function StudioStory({ title, subtitle, reasons, testimonials }: Props) {
  return (
    <>
      {!!reasons.length && (
        <section className="np-why" id="why" aria-labelledby="why-heading">
          <header>
            <h2 id="why-heading">Why Nicopixel</h2>
            <p>
              {title} <em>{subtitle}</em>
            </p>
            <SunPrint />
          </header>
          <ol>
            {reasons.map((reason, i) => (
              <li key={reason.id}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{reason.title}</h3>
                  {reason.description && <p>{reason.description}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {!!testimonials.length && <Voices items={testimonials} />}
    </>
  )
}
