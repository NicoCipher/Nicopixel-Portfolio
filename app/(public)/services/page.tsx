import { serviceCategory } from '@/lib/serviceCategory'
import { createPublicClient } from '@/lib/supabase/static'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { Project } from '@/types'
import { safeJsonLd } from '@/lib/safeJsonLd'
import { ServiceDeck, type Plate } from './ServiceDeck'
import './services.css'

import {pagePreview} from '@/lib/seo'
export const metadata: Metadata = {
  ...pagePreview('services','Logo design, visual identities, event graphics and print design in Lagos, Nigeria. Explore work, timelines and deliverables from Nicopixel.'),
  title: 'Graphic Design Services in Lagos, Nigeria',
  description:
    'Logo design, visual identities, event graphics and print design in Lagos, Nigeria. Explore work, timelines and deliverables from Nicopixel.',
  alternates: { canonical: 'https://nicopixel.vercel.app/services' },
}

type ServiceRow = {
  id: string
  num: string
  title: string
  description: string | null
  deliverables: string[]
  timeline: string | null
  category?: string | null
}
type Sample = Pick<
  Project,
  'slug' | 'title' | 'category' | 'cover_image' | 'images'
>

// These two identities also include physical applications in their galleries.
const applications = [
  { slug: 'ephanie-couture-brand-identity', image: 1 },
  { slug: 'kemora-logo', image: 3 },
]
function selectPlates(category: string, projects: Sample[]): Plate[] {
  const matches = projects.filter((project) => project.category === category)
  const slides: Plate[] = []
  function add(project: Sample, src?: string | null) {
    if (src && !slides.some((slide) => slide.src === src)) {
      slides.push({ src, title: project.title, slug: project.slug })
    }
  }
  for (const project of matches)
    add(project, project.cover_image || project.images?.[0])
  if (!slides.length && category === 'print') {
    for (const { slug, image } of applications) {
      const project = projects.find((project) => project.slug === slug)
      if (project) add(project, project.images?.[image] || project.cover_image)
    }
  }
  if (slides.length < 3)
    for (const project of matches)
      for (const image of project.images || []) add(project, image)
  return slides
}

export default async function ServicesPage() {
  const supabase = createPublicClient()
  const [
    { data: services },
    { data: steps },
    { data: faqs },
    { data: projects },
  ] = await Promise.all([
    supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .order('sort_order'),
    supabase.from('process_steps').select('*').order('sort_order'),
    supabase.from('faqs').select('*').eq('active', true).order('sort_order'),
    supabase
      .from('projects')
      .select('slug,title,category,cover_image,images')
      .eq('published', true)
      .order('sort_order'),
  ])
  const list: ServiceRow[] = services || []
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: list.map((svc, i) => ({
      '@type': 'Service',
      position: i + 1,
      name: svc.title,
      description: svc.description,
      provider: { '@type': 'ProfessionalService', name: 'Nicopixel' },
      areaServed: ['Lagos', 'Nigeria'],
    })),
  }
  return (
    <div className="svc">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <header className="svc-index">
        <h1>
          <i />
          Services
        </h1>
        <div>
          {list.map((s) => (
            <a key={s.id} href={'#service-' + s.id}>
              {s.title} ↓
            </a>
          ))}
        </div>
      </header>
      {list.map((s, i) => (
        <section
          className="svc-chapter"
          key={s.id}
          id={'service-' + s.id}
          aria-labelledby={'title-' + s.id}
        >
          <div className="svc-title">
            <span className="svc-number">
              {s.num || String(i + 1).padStart(2, '0')}
            </span>
            <h2 id={'title-' + s.id}>{s.title}</h2>
          </div>
          <ServiceDeck
            plates={selectPlates(serviceCategory(s), projects || [])}
            name={s.title}
            events={serviceCategory(s) === 'events'}
            priority={i === 0}
          />
          <div className="svc-copy">
            <p>{s.description}</p>
            {!!s.deliverables?.length && (
              <details>
                <summary>What’s included</summary>
                <ul>
                  {s.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            )}
            {s.timeline && <p className="svc-time">Timeline · {s.timeline}</p>}
            <Link href={'/contact?service=' + serviceCategory(s)}>
              Start a project <span>↗</span>
            </Link>
          </div>
        </section>
      ))}
      {!!steps?.length && (
        <section className="svc-notes">
          <h2>Process</h2>
          <div>
            {steps.map((step) => (
              <article key={step.id}>
                <h3>
                  <span>{step.num}</span>
                  {step.title}
                </h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      {!!faqs?.length && (
        <section className="svc-notes">
          <h2>FAQs</h2>
          <div>
            {faqs.map((q) => (
              <details key={q.id}>
                <summary>{q.question}</summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <Link className="svc-end" href="/work">
        All work <span>↗</span>
      </Link>
    </div>
  )
}
