import { cache } from 'react'
import { createPublicClient } from '@/lib/supabase/static'
import { notFound } from 'next/navigation'
import Image from '@/components/ui/Artwork'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ProjectPalette } from '@/components/sections/ProjectPalette'
import { ProjectGallery } from '@/components/sections/ProjectGallery'
import './edition.css'
import { safeJsonLd } from '@/lib/safeJsonLd'

const BASE_URL = 'https://nicopixel.vercel.app'

// Build the published catalogue ahead of time. New slugs still render on demand.
export const revalidate = 300
export async function generateStaticParams() {
  const { data } = await createPublicClient()
    .from('projects')
    .select('slug')
    .eq('published', true)
  return data || []
}

const loadProject = cache(async (slug: string) => {
  const { data, error } = await createPublicClient()
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()
  if (error) throw error
  return data
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = await loadProject(slug)
  if (!project) return { title: 'Project Not Found' }

  const title = project.seo_title || project.title
  const description =
    project.seo_description ||
    project.description ||
    `${project.category} design project by Nicopixel.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/work/${slug}`,
      images: [
        {
          url: `${BASE_URL}/share/work/${slug}`,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${BASE_URL}/share/work/${slug}`],
    },
    alternates: { canonical: `${BASE_URL}/work/${slug}` },
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = createPublicClient()

  const project = await loadProject(slug)
  if (!project) notFound()

  // Match Work even when several projects have the same sort order.
  const { data: catalogue } = await supabase
    .from('projects')
    .select('id,title,slug,cover_image,category')
    .eq('published', true)
    .order('sort_order')
    .order('id')
  const index = catalogue?.findIndex((p) => p.id === project.id) ?? -1
  const remaining =
    catalogue && index >= 0
      ? [...catalogue.slice(index + 1), ...catalogue.slice(0, index)]
      : []
  const [nextProject, ...related] = remaining
  const others = related
    .filter((p) => p.category === project.category)
    .slice(0, 3)
  const discipline =
    project.category === 'brand'
      ? 'brand identity'
      : project.category === 'events'
        ? 'event design'
        : 'print design'

  // JSON-LD for this specific project
  const projectUrl = `${BASE_URL}/work/${slug}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        name: project.title,
        description: project.description,
        image: project.cover_image,
        url: projectUrl,
        creator: { '@id': `${BASE_URL}/#founder` },
        genre: project.category,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Work',
            item: `${BASE_URL}/work`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: project.title,
            item: projectUrl,
          },
        ],
      },
    ],
  }

  const direction = (key: string) => {
    switch (key) {
      case 'ephanie-couture-brand-identity':
        return 'couture'
      case 'edi-s-elegance':
        return 'parfum'
      case 'kemora-logo':
        return 'botanical'
      case 'showskillz':
        return 'record'
      default:
        return 'studio'
    }
  }
  const edition = direction(slug)
  // The listing cover is separate from the artwork in the CMS.
  const gallery: string[] = (project.images || []).filter(Boolean)
  const images = Array.from(
    new Set<string>(
      (edition !== 'botanical' && edition !== 'couture'
        ? [project.cover_image, ...gallery]
        : [...gallery, project.cover_image]
      ).filter(Boolean),
    ),
  )
  const title =
    edition === 'botanical' && project.title.trim() === 'KEMORA'
      ? 'Kemora'
      : project.title.trim()
  if (edition === 'botanical' && gallery.length >= 4) {
    images.unshift(images.splice(1, 1)[0])
  }
  const notes = project.is_case_study
    ? [
        ['Client', project.client_name],
        ['Industry', project.industry],
        ['Brief', project.brief],
        ['Challenge', project.challenge],
        ['Approach', project.approach],
        ['Outcome', project.outcome],
        ['Results', project.results],
      ].filter(([, value]) => value)
    : []
  const description: string = project.description?.trim() || ''
  const lead =
    description.length > 220
      ? description.match(/^.{36,220}?[.!?](?=\s)/)?.[0] || description
      : description
  if (lead.length < description.length) {
    notes.unshift(['Overview', description.slice(lead.length).trim()])
  }

  return (
    <article data-project={slug} className="edition" data-edition={edition}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <ProjectGallery key={slug} images={images} title={title}>
        <header>
          {edition === 'studio' && slug !== 'enitan-footwears' && images[0] && (
            <div className="edition-wash" aria-hidden="true">
              <Image src={images[0]} alt="" fill sizes="240px" />
            </div>
          )}
          {edition === 'parfum' && (
            <svg
              className="sillage"
              viewBox="0 0 600 260"
              fill="none"
              aria-hidden="true"
            >
              {Array.from({ length: 23 }, (_, i) => (
                <path
                  key={i}
                  stroke="currentColor"
                  strokeWidth=".85"
                  pathLength="1"
                  d={`M -12 ${180 + i * 2} C 190 ${340 - i * 9} 270 ${-95 + i * 10} 366 ${72 + i * 4} S 135 ${230 - i * 7} 266 ${136 - i * 3} S 480 ${238 - i * 4} 626 ${14 + i * 3}`}
                />
              ))}
            </svg>
          )}
          <Link href="/work">← All projects</Link>
          <div>
            <small>
              {project.category === 'brand'
                ? 'Brand identity'
                : project.category}{' '}
              /{' '}
              {project.industry ||
                {
                  couture: 'Fashion',
                  parfum: 'Fragrance',
                  botanical: 'Skincare',
                  record: 'Music',
                  studio: 'Nicopixel',
                }[edition]}
            </small>
            <h1
              style={
                edition === 'studio'
                  ? {
                      fontSize:
                        Math.min(
                          20,
                          163 /
                            Math.max(
                              ...title
                                .split(/\s+/)
                                .map((word: string) => word.length),
                            ),
                        ) + 'cqw',
                    }
                  : undefined
              }
            >
              {edition === 'parfum' && /^edi['’]s elegance$/i.test(title) ? (
                <>
                  {title.split(' ')[0]} <em>Elegance</em>
                </>
              ) : edition === 'couture' && /^ephanie couture$/i.test(title) ? (
                <>
                  Ephanie <em>Couture</em>
                </>
              ) : (
                title
              )}
            </h1>
            {edition === 'couture' && (
              <svg aria-hidden="true" viewBox="0 0 420 88">
                <path
                  d="M-5 73C103 74 269 -12 240 22S102 99 153 41S252 91 424 33"
                  fill="none"
                  stroke="currentColor"
                  pathLength="1"
                />
              </svg>
            )}
            {edition === 'record' && (
              <div className="wave" aria-hidden="true">
                {Array.from({ length: 62 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      height:
                        10 +
                        82 * Math.abs(Math.sin(i * 0.32) * Math.cos(i * 1.23)) +
                        '%',
                      animationDelay: -i * 0.17 + 's',
                    }}
                  />
                ))}
              </div>
            )}
          </div>
          {images.length === 1 && <a href="#plate-0">View artwork ↓</a>}
          {images.length > 1 && (
            <nav aria-label="Artwork index">
              {images.map((src, i) => (
                <a
                  key={i}
                  href={'#plate-' + i}
                  aria-label={'Jump to artwork ' + (i + 1)}
                >
                  <Image src={src} alt="" fill sizes="70px" />
                </a>
              ))}
            </nav>
          )}
        </header>
      </ProjectGallery>
      <ProjectPalette key={slug} images={images} />
      {(project.description || notes.length > 0) && (
        <section className="edition-notes">
          {lead && <p>{lead}</p>}
          {notes.length > 0 && (
            <details>
              <summary>Behind the design</summary>
              <dl>
                {notes.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
        </section>
      )}
      <div className="edition-brief">
        <small>Inspired by {title}?</small>
        <Link href={'/contact?project=' + encodeURIComponent(slug)}>
          Start {project.category === 'events' ? 'an' : 'a'} {discipline}{' '}
          project <span aria-hidden>↗</span>
        </Link>
      </div>
      {others.length > 0 && (
        <nav className="edition-more" aria-label="Related projects">
          <div>
            <small>More {discipline}</small>
            <Link href="/work">All work ↗</Link>
          </div>
          <div className="edition-sheet">
            {others.map((p, i) => (
              <Link key={p.slug} href={'/work/' + p.slug}>
                <div>
                  {p.cover_image ? (
                    <Image
                      src={p.cover_image}
                      alt=""
                      fill
                      sizes="(max-width:680px) 78vw, 30vw"
                    />
                  ) : (
                    <span>{p.title.slice(0, 1)}</span>
                  )}
                </div>
                <span>
                  <small>0{i + 1}</small>
                  {p.title}
                  <span aria-hidden>↗</span>
                </span>
              </Link>
            ))}
          </div>
        </nav>
      )}
      {nextProject && (
        <Link
          className="edition-next"
          data-project={nextProject.slug}
          data-edition={direction(nextProject.slug)}
          href={'/work/' + nextProject.slug}
        >
          {nextProject.cover_image && (
            <Image
              src={nextProject.cover_image}
              alt=""
              fill
              sizes="(max-width:760px) 100vw, 32vw"
            />
          )}
          <div>
            <small>Next project</small>
            <h2>{nextProject.title}</h2>
          </div>
          <span>→</span>
        </Link>
      )}
    </article>
  )
}
