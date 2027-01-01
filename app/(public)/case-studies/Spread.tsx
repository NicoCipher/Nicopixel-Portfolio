'use client'
import { useSwipe } from '@/components/ui/useSwipe'

import Image from '@/components/ui/Artwork'
import Link from 'next/link'
import { useState } from 'react'

export type Study = {
  id: string
  slug: string
  title: string
  category: string
  industry: string | null
  client_name: string | null
  cover_image: string | null
  images: string[] | null
  brief: string | null
  challenge: string | null
  approach: string | null
  outcome: string | null
  results: string | null
  description: string | null
}

const edits: Record<string, number[]> = {
  'ephanie-couture-brand-identity': [2, 0, 1, 4, 3],
  'kemora-logo': [2, 1, 0, 3, 1],
  showskillz: [1, 0, 0, 1, 0],
}

export function Spread({ study, index }: { study: Study; index: number }) {
  const [active, setActive] = useState(0)
  const art = study.images?.filter(Boolean) ?? []
  const order = edits[study.slug]
  const sections = [
    'brief',
    'challenge',
    'approach',
    'outcome',
    'results',
  ] as const
  const chapters = sections
    .map((key, i) => ({
      label: key,
      text: study[key],
      image:
        art[order?.[i] ?? i] ||
        (i === 0 && study.cover_image) ||
        art[i % art.length] ||
        study.cover_image,
    }))
    .filter((ch) => ch.text?.trim())
  const swipe = useSwipe((delta) =>
    setActive((i) => Math.max(0, Math.min(i + delta, chapters.length - 1))),
  )
  const page = chapters[active] ?? {
    label: 'Overview',
    text: study.description,
    image: study.cover_image || art[0],
  }
  const title = study.title.trim()
  return (
    <article
      className="study"
      {...swipe}
      id={study.slug}
      aria-label={title}
      data-project={study.slug}
    >
      <div className="study-art">
        {page.image ? (
          <Image
            key={page.image}
            src={page.image}
            alt={title + ' — ' + page.label}
            fill
            priority={index === 0 && active === 0}
            sizes="(max-width: 760px) 92vw, 46vw"
          />
        ) : (
          <Image src="/brand/logo-peach.svg" alt="" width={100} height={80} />
        )}
      </div>
      <div className="study-paper">
        <div className="study-line">
          <span>Case {String(index + 1).padStart(2, '0')}</span>
          <span>
            {study.industry ||
              (study.category === 'brand' ? 'Brand identity' : study.category)}
          </span>
        </div>
        <h2>{title}</h2>
        {study.client_name &&
          study.client_name.trim().toLowerCase() !== title.toLowerCase() && (
            <p className="study-client">{study.client_name}</p>
          )}
        {!!chapters.length && (
          <div
            role="group"
            aria-label={title + ' chapters'}
            className="study-chapters"
          >
            {chapters.map((ch, i) => (
              <button
                key={ch.label}
                aria-pressed={i === active}
                type="button"
                onClick={() => setActive(i)}
              >
                {ch.label}
              </button>
            ))}
          </div>
        )}
        <div aria-live="polite" aria-atomic="true" className="study-copy">
          <p key={page.label}>{page.text}</p>
        </div>
        <div className="study-bottom">
          <Link href={'/work/' + study.slug}>View project ↗</Link>
          <span aria-hidden="true">
            {' '}
            {String(active + 1).padStart(2, '0')} /{' '}
            {String(chapters.length || 1).padStart(2, '0')}
          </span>
        </div>
      </div>
    </article>
  )
}
