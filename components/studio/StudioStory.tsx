'use client'
import { useSwipe } from '@/components/ui/useSwipe'
import { useAutoAdvance } from '@/components/ui/useAutoAdvance'
import { useState } from 'react'
import './story.css'
import Link from 'next/link'
import Artwork from '@/components/ui/Artwork'

type Sample = {
  title: string
  slug: string
  images: string[] | null
  cover_image: string | null
}
const details = [
  {
    slug: 'ephanie-couture-brand-identity',
    image: 1,
    label: 'From monogram to swing tag',
  },
  { slug: 'showskillz', image: 1, label: 'One mark, multiple formats' },
  { slug: 'kemora-logo', image: 3, label: 'From identity to packaging' },
  { slug: 'edi-s-elegance', image: 1, label: 'Finishing details' },
]

type Reason = { id: string; title: string; description: string | null }
type Testimonial = {
  id: string
  name: string
  role: string | null
  quote: string
  client_logo?: string | null
}
type Props = {
  samples: Sample[]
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

function Voices({
  items,
  samples,
}: {
  items: Testimonial[]
  samples: Sample[]
}) {
  const [index, setIndex] = useState(0)
  const current = index % items.length
  const seconds = Math.max(
    9,
    2 + items[current].quote.trim().split(/\s+/).length / 3,
  )
  const section = useAutoAdvance(
    items.length,
    current,
    seconds * 1000,
    setIndex,
  )
  const move = (step: number) =>
    setIndex((i) => (i + step + items.length) % items.length)
  const swipe = useSwipe(move)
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
      <div className="voice-body" {...swipe}>
        <svg viewBox="0 0 21 15" aria-hidden="true" fill="currentColor">
          <path id="quote-pixel" d="M9 0v3H6v2H4v2h5v8H0V5h2V3h2V1h2V0Z" />
          <use href="#quote-pixel" x="12" />
        </svg>
        <div aria-live="off" aria-atomic="true">
          {items.map((entry, i) => {
            const project =
              entry.name.trim().toLowerCase() === 'divine gift' &&
              entry.role?.trim().toLowerCase() === 'hair stylist'
                ? samples.find((p) => p.slug === 'divine-gift-beauty-salon')
                : undefined
            const mark = entry.client_logo || project?.cover_image
            return (
              <figure key={entry.id} aria-hidden={i !== current}>
                <blockquote>{entry.quote}</blockquote>
                <figcaption>
                  {mark && (
                    <span className="client-mark">
                      <Artwork src={mark} width={52} height={52} alt="" />
                    </span>
                  )}
                  {entry.name}
                  {entry.role && <span>{entry.role}</span>}
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function StudioStory({
  title,
  subtitle,
  reasons,
  testimonials,
  samples,
}: Props) {
  const [selected, select] = useState(0)
  const example = details[Math.max(selected, 0)]
  const project = samples.find((p) => p.slug === example?.slug)
  const src = project?.images?.[example?.image] || project?.cover_image
  const swipe = useSwipe((dir) => {
    if (reasons.length)
      select((i) => (i + dir + reasons.length) % reasons.length)
  })
  const demo =
    project && src ? (
      <Link
        className="why-demo"
        data-sample={example.slug}
        {...swipe}
        key={src}
        href={'/work/' + project.slug}
      >
        <div>
          <Artwork
            src={src}
            fill
            sizes="(max-width:760px) 90vw, 38vw"
            alt={project.title}
          />
          {project.cover_image && project.cover_image !== src && (
            <span>
              <Artwork src={project.cover_image} fill sizes="90px" alt="" />
            </span>
          )}
        </div>
        <small>{example.label} ↗</small>
      </Link>
    ) : (
      <SunPrint />
    )
  return (
    <>
      {!!reasons.length && (
        <section className="np-why" id="why" aria-labelledby="why-heading">
          <header>
            <h2 id="why-heading">Why Nicopixel</h2>
            <p>
              {title} <em>{subtitle}</em>
            </p>
            <div className="why-wide">{demo}</div>
          </header>
          <ol>
            {reasons.map((reason, i) => (
              <li key={reason.id} data-current={i === selected}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={selected === i}
                      aria-controls={'reason-' + i}
                      onClick={(e) => {
                        const row = e.currentTarget.closest('li')
                        select(i === selected ? -1 : i)
                        if (matchMedia('(max-width:760px)').matches)
                          requestAnimationFrame(() => {
                            if (
                              row &&
                              (row.getBoundingClientRect().top < 85 ||
                                row.getBoundingClientRect().bottom >
                                  innerHeight)
                            )
                              row.scrollIntoView({
                                block: 'start',
                                behavior: matchMedia(
                                  '(prefers-reduced-motion: reduce)',
                                ).matches
                                  ? 'instant'
                                  : 'smooth',
                              })
                          })
                      }}
                    >
                      {reason.title}
                      <span aria-hidden="true">
                        {selected === i ? '−' : '+'}
                      </span>
                    </button>
                  </h3>
                  <div hidden={selected !== i} id={'reason-' + i}>
                    {reason.description && <p>{reason.description}</p>}
                    {selected === i && project && (
                      <div className="why-inline">{demo}</div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {!!testimonials.length && (
        <Voices samples={samples} items={testimonials} />
      )}
    </>
  )
}
