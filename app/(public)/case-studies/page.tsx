import { createPublicClient } from '@/lib/supabase/static'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Spread, type Study } from './Spread'
import './studies.css'

import {pagePreview} from '@/lib/seo'
export const metadata: Metadata = {
  ...pagePreview('case-studies','Explore the briefs, design decisions and results behind Nicopixel’s identity, event and print projects.'),
  title: 'Case Studies',
  description:
    'Explore the briefs, design decisions and results behind Nicopixel’s identity, event and print projects.',
  alternates: { canonical: 'https://nicopixel.vercel.app/case-studies' },
}

export default async function CaseStudiesPage() {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('projects')
    .select(
      'id,title,slug,category,cover_image,images,client_name,industry,brief,challenge,approach,outcome,results,description',
    )
    .eq('published', true)
    .eq('is_case_study', true)
    .order('sort_order', { ascending: true })
  const studies: Study[] = data ?? []
  return (
    <div className="studies">
      <header>
        <h1>
          Case{' '}
          <svg aria-hidden="true" viewBox="0 0 24 20" fill="currentColor">
            <path d="M1 3h3v12h6v1h1v2H9v-1H1zm22 0h-3v12h-6v1h-1v2h2v-1h8z" />
            <path d="M5 1h4v1h2v12H9v-1H5zm14 0h-4v1h-2v12h2v-1h4z" />
          </svg>{' '}
          Studies
        </h1>
        {!!studies.length && (
          <details className="case-index">
            <summary>Browse case studies ({studies.length})</summary>
            <nav aria-label="Case study index">
              {studies.map((s, i) => (
                <a key={s.id} href={'#' + s.slug}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                  <span>↓</span>
                </a>
              ))}
            </nav>
          </details>
        )}
      </header>
      {studies.length ? (
        studies.map((s, i) => <Spread key={s.id} study={s} index={i} />)
      ) : (
        <p>
          {error
            ? 'Case studies are unavailable right now.'
            : 'Case studies coming soon.'}
        </p>
      )}
      <Link href="/work" className="studies-all">
        Explore all work ↗
      </Link>
    </div>
  )
}
