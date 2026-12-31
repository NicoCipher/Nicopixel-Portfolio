'use client'
import { Cover } from '@/app/(public)/blog/Cover'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { DraggableProjects } from './DraggableProjects'
import { DeleteBlogPostButton } from './DeleteBlogPostButton'
import { DeleteProjectButton } from './DeleteProjectButton'

type Entry = {
  id: string
  title: string
  category: string
  published: boolean
  slug: string
  cover_image: string | null
}
type Work = Entry & {
  featured: boolean
  sort_order: number
  is_case_study: boolean
}
type Library =
  { projects: Work[]; posts?: never } | { posts: Entry[]; projects?: never }

export function Library({ projects, posts }: Library) {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState(false)
  const route = projects ? 'projects' : 'blog'
  const entries = projects ?? posts
  const filters: Record<string, (item: Entry) => boolean> = {
    All: () => true,
    Live: (item) => item.published,
    Drafts: (item) => !item.published,
  }
  if (projects) {
    filters.Featured = (item) => (item as Work).featured
    filters['Case studies'] = (item) => (item as Work).is_case_study
  }
  const results = entries
    .filter(filters[filter])
    .filter((x) =>
      (x.title + ' ' + x.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
  return (
    <section className="desk-page">
      <header className="desk-head">
        <h1>{projects ? 'Projects' : 'Insights'}</h1>
        {projects && projects.length > 1 && (
          <button onClick={() => setOrder(!order)}>
            {order ? 'Back to library' : 'Reorder'}
          </button>
        )}
        <Link className="desk-action" href={'/admin/' + route + '/new'}>
          + New {projects ? 'project' : 'post'}
        </Link>
      </header>
      {order && projects ? (
        <DraggableProjects initialProjects={projects} />
      ) : (
        <>
          <div className="desk-filters">
            {Object.entries(filters).map(([name, test]) => (
              <button
                key={name}
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
              >
                {name} <small>{entries.filter(test).length}</small>
              </button>
            ))}
            <input
              type="search"
              aria-label="Search title or category"
              placeholder="Search title or category"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {results.map((item) => (
            <div className="desk-row" key={item.id}>
              <EntryLink item={item} route={route} />
              {item.published && (
                <Link
                  target="_blank"
                  href={'/' + (projects ? 'work' : 'blog') + '/' + item.slug}
                >
                  View ↗
                </Link>
              )}
              {projects ? (
                <DeleteProjectButton id={item.id} />
              ) : (
                <DeleteBlogPostButton id={item.id} />
              )}
            </div>
          ))}
          {!results.length && (
            <p>
              No {projects ? 'projects' : 'posts'}{' '}
              {entries.length ? 'match these filters.' : 'yet.'}
            </p>
          )}
        </>
      )}
    </section>
  )
}
export function EntryLink({ item, route }: { item: Entry; route: string }) {
  return (
    <Link className="desk-item" href={'/admin/' + route + '/' + item.id}>
      <div className="desk-cover">
        {item.cover_image ? (
          <Image alt="" src={item.cover_image} fill sizes="90px" />
        ) : route === 'blog' ? (
          <Cover post={{ ...item, excerpt: null, published_at: null }} />
        ) : (
          item.title.slice(0, 1)
        )}
      </div>
      <span>
        {item.title}
        <small>
          {item.category}
          {'featured' in item && item.featured ? ' · Featured' : ''}
          {'is_case_study' in item && item.is_case_study ? ' · Case study' : ''}
        </small>
      </span>
      <em data-live={item.published}>{item.published ? 'Live' : 'Draft'}</em>
    </Link>
  )
}
export function Visibility({
  live,
  onChange,
}: {
  live: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <fieldset className="desk-status">
      <legend>Visibility after saving</legend>
      {[false, true].map((value) => (
        <label key={String(value)}>
          <input
            type="radio"
            name="visibility"
            checked={live === value}
            onChange={() => onChange(value)}
          />
          {value ? 'Public' : 'Draft'}
        </label>
      ))}
    </fieldset>
  )
}
