'use client'
import { useSwipe } from '@/components/ui/useSwipe'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from '@/components/ui/Artwork'
import type { ImageProps } from 'next/image'
import type { Project, Category } from '@/types'

// Retry the original artwork once if the image optimiser times out.
function GalleryImage({ src, alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState<ImageProps['src']>()
  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      unoptimized={failed === src}
      onError={failed === src ? undefined : () => setFailed(src)}
    />
  )
}

const categories = ['all', 'brand', 'events', 'print'] as const
const number = (n: number) => String(n).padStart(2, '0')
type Piece = Pick<
  Project,
  'id' | 'slug' | 'title' | 'category' | 'images' | 'cover_image'
>
type Frame = { project: Piece; src: string; position: number; total: number }

// Lead with the campaign, then show the mark and its physical application.
const printImages: Record<string, number> = {
  'ephanie-couture-brand-identity': 1,
  'kemora-logo': 3,
}
function matches(p: Piece, cat: 'all' | Category) {
  return (
    cat === 'all' ||
    p.category === cat ||
    (cat === 'print' && !!p.images?.[printImages[p.slug]])
  )
}
const hangingOrder: Record<string, number[]> = {
  'ephanie-couture-brand-identity': [0, 2, 1, 4],
  'kemora-logo': [3, 0, 1, 2],
  showskillz: [0, 1],
}
function arrange(project: Piece) {
  const images = project.images || []
  const order = hangingOrder[project.slug]
  const selection = order ? order.map((i) => images[i]) : []
  const art = Array.from(
    new Set(
      [...selection, project.cover_image, ...images].filter(
        (src): src is string => !!src,
      ),
    ),
  )
  return art.map((src, i) => ({
    project,
    src,
    position: i + 1,
    total: art.length,
  }))
}

function Aperture() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="50" fill="var(--np-orange)" />
      <g fill="var(--np-plum)">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={'rotate(' + i * 45 + ' 50 50)'}
            d="M50 50L34 0H37L54 50Z"
          />
        ))}
        <circle cx="50" cy="50" r="21" />
      </g>
      <path
        fill="var(--np-peach)"
        d="M47 35h6v9h3v3h9v6h-9v3h-3v9h-6v-9h-3v-3h-9v-6h9v-3h3Z"
      />
    </svg>
  )
}

function Viewer({
  frames,
  start,
  close,
}: {
  frames: Frame[]
  start: number
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(start)
  const item = frames[index]
  const move = (delta: number) => {
    setIndex((i) => (i + delta + frames.length) % frames.length)
  }
  const swipe = useSwipe(move)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  useEffect(() => {
    dialog.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [index])
  return (
    <dialog
      className="art-viewer"
      ref={dialog}
      aria-label="Artwork viewer"
      onCancel={close}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          move(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <div className="art-bar">
        <Link href={'/work/' + item.project.slug} onClick={close}>
          {item.project.title} ↗
        </Link>
        <small aria-live="polite">
          {number(item.position)} / {number(item.total)}
        </small>
        <button type="button" aria-label="Close viewer" onClick={close}>
          ×
        </button>
      </div>
      <div className="art-screen" {...swipe}>
        <GalleryImage
          key={index}
          src={item.src}
          alt={item.project.title + ' artwork ' + item.position}
          fill
          sizes="100vw"
          priority
        />
        {frames.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous artwork"
              onClick={() => move(-1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next artwork"
              onClick={() => move(1)}
            >
              →
            </button>
          </>
        )}
      </div>
      <div className="art-reel">
        {frames.map((f, i) => (
          <button
            key={f.project.id + '-' + f.position}
            aria-current={i === index}
            aria-label={f.project.title + ' artwork ' + f.position}
            onClick={() => {
              setIndex(i)
            }}
          >
            <GalleryImage src={f.src} fill sizes="64px" alt="" />
          </button>
        ))}
      </div>
    </dialog>
  )
}

// Keep the gallery prerendered. Restore the local filter when returning via Back.
function subscribeFilters(update: () => void) {
  window.addEventListener('popstate', update)
  window.addEventListener('gallery-filter', update)
  return () => {
    window.removeEventListener('popstate', update)
    window.removeEventListener('gallery-filter', update)
  }
}
export function WorkGallery({ projects }: { projects: Piece[] }) {
  const router = useRouter()
  const query = useSyncExternalStore(
    subscribeFilters,
    () => location.search,
    () => '',
  )
  const params = new URLSearchParams(query)
  const active =
    categories.find(
      (c) =>
        params.get('category') === c && projects.some((p) => matches(p, c)),
    ) ?? 'all'
  const grid = params.get('view') === 'grid'
  function filter(cat: typeof active, tiles: boolean) {
    const url = new URL(location.href)
    if (cat === 'all') url.searchParams.delete('category')
    else url.searchParams.set('category', cat)
    if (tiles) url.searchParams.set('view', 'grid')
    else url.searchParams.delete('view')
    window.history.replaceState(null, '', url)
    window.dispatchEvent(new Event('gallery-filter'))
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const [start, setStart] = useState<number | null>(null)
  const entries = projects
    .filter((p) => matches(p, active))
    .map((project) => {
      const art = arrange(project)
      if (active === 'print') {
        const application = project.images?.[printImages[project.slug]]
        art.sort(
          (a, b) =>
            Number(b.src === application) - Number(a.src === application),
        )
        art.forEach((frame, i) => {
          frame.position = i + 1
        })
      }
      return { project, art }
    })
  const frames = entries.flatMap((entry) => entry.art)

  return (
    <section className="exhibit" data-layout={grid ? 'grid' : 'showcase'}>
      <header>
        <h1 aria-label="Work">
          W<Aperture />
          RK
        </h1>
        {entries.length > 1 && (
          <button
            className="random-work"
            onClick={() =>
              router.push(
                '/work/' +
                  entries[Math.floor(Math.random() * entries.length)].project
                    .slug,
              )
            }
          >
            Shuffle ↝
          </button>
        )}
      </header>
      <div className="hang-options">
        <div className="hang-tools">
          <div role="group" aria-label="Filter projects">
            {categories.map((cat) => {
              const count =
                cat === 'all'
                  ? projects.length
                  : projects.filter((p) => matches(p, cat)).length
              if (!count) return null
              return (
                <button
                  key={cat}

                  aria-pressed={active === cat}
                  onClick={() => filter(cat, grid)}
                >
                  {cat}
                  <sup>{number(count)}</sup>
                </button>
              )
            })}
          </div>
          <div role="group" aria-label="Gallery layout">
            {[false, true].map((mode) => (
              <button
                key={String(mode)}
                aria-pressed={grid === mode}
                onClick={() => filter(active, mode)}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                  <path
                    d={
                      mode
                        ? 'M0 0h7v7H0zM9 0h7v7H9zM0 9h7v7H0zM9 9h7v7H9z'
                        : 'M0 0h9v16H0zM11 0h5v7h-5zM11 9h5v7h-5z'
                    }
                  />
                </svg>
                {mode ? 'Grid' : 'Showcase'}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div
        key={active + String(grid)}
        className={grid ? 'hang-grid' : 'hang-show'}
      >
        {entries.map(({ project, art }, i) => {
          const tiles = art.slice(0, grid ? 1 : 3)
          return (
            <article
              className="hang-piece"
              key={project.id}
              data-project={project.slug}
            >
              <Link className="hang-caption" href={'/work/' + project.slug}>
                <small>{number(i + 1)}</small>
                <h2>{project.title}</h2>
                <span className="hang-rule" />
                <small>
                  {active === 'print'
                    ? 'Print & collateral'
                    : project.category === 'brand'
                      ? 'Brand identity'
                      : project.category}
                </small>
                <span className="hang-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
              <div className="hang-wall" data-count={tiles.length}>
                {tiles.map((frame, j) => (
                  <button
                    key={frame.src}
                    type="button"
                    className="hang-frame"
                    aria-label={
                      'Enlarge ' + project.title + ' artwork ' + frame.position
                    }
                    onClick={() => setStart(frames.indexOf(frame))}
                  >
                    <GalleryImage
                      src={frame.src}
                      alt={project.title + ' ' + frame.position}
                      fill
                      priority={i === 0 && j === 0}
                      sizes={
                        grid
                          ? '(max-width:700px) 46vw, 31vw'
                          : j
                            ? '(max-width:700px) 46vw, 34vw'
                            : '(max-width:700px) 92vw, 66vw'
                      }
                    />
                    <span aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        fill="none"
                      >
                        <path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" />
                      </svg>
                    </span>
                  </button>
                ))}
                {!tiles.length && (
                  <Link className="no-art" href={'/work/' + project.slug}>
                    {project.title} ↗
                  </Link>
                )}
              </div>
              {!grid && !!art.length && (
                <div className="hang-foot">
                  <button onClick={() => setStart(frames.indexOf(art[0]))}>
                    <i aria-hidden="true" />
                    {number(art.length)} {art.length === 1 ? 'image' : 'images'}
                  </button>
                  <Link href={'/work/' + project.slug}>View project ↗</Link>
                </div>
              )}
            </article>
          )
        })}
        {!entries.length && <p>No projects published yet.</p>}
      </div>
      {start !== null && (
        <Viewer frames={frames} start={start} close={() => setStart(null)} />
      )}
    </section>
  )
}
