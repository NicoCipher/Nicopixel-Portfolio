import { createPublicClient } from '@/lib/supabase/static'
import Link from 'next/link'
import { Cover, Byline, type Post } from './Cover'
import type { Metadata } from 'next'

import {pagePreview} from '@/lib/seo'
export const metadata: Metadata = {
  ...pagePreview('blog','Thoughts on branding, design, and building a visual identity that works — from a Lagos-based graphic designer.'),
  title: 'Insights',
  description:
    'Thoughts on branding, design, and building a visual identity that works — from a Lagos-based graphic designer.',
  alternates: { canonical: 'https://nicopixel.vercel.app/blog' },
}

export default async function BlogPage() {
  const supabase = createPublicClient()
  const { data: posts, error } = await supabase
    .from('blog_posts')
    .select('id, title, slug, excerpt, cover_image, category, published_at')
    .eq('published', true)
    .order('published_at', { ascending: false })

  return (
    <div className="journal">
      <header className="ink-head">
        <h1>Insights</h1>
        <svg viewBox="0 0 29 15" fill="currentColor" aria-hidden="true">
          <path d="M0 6h3V4h3V2h4V0h9v2h4v2h3v2h3v3h-3v2h-3v2h-4v2h-9v-2H6v-2H3V9H0Z" />
          <g fill="#1c0e19">
            <path d="M10 4h2V2h5v2h2v7h-2v2h-5v-2h-2Z" />
            <path fill="#ffb196" d="M14 4h3v3h-3Z" />
          </g>
        </svg>
        <p>
          Design notes by <br />
          Taiwo Olumide
        </p>
      </header>
      {posts?.length ? (
        <section className="ink-list" aria-label="Articles">
          {posts.map((post: Post, i: number) => (
            <Link
              href={'/blog/' + post.slug}
              key={post.id}
              className="ink-story"
            >
              <Cover post={post} priority={i === 0} />
              <div>
                <Byline post={post} />
                <h2>{post.title}</h2>
                {post.excerpt && <p>{post.excerpt}</p>}
                <span>Read article ↗</span>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <div className="ink-empty">
          <p>
            {error
              ? 'The articles are unavailable right now.'
              : 'New articles coming soon.'}
          </p>
          <Link href="/case-studies">Explore case studies ↗</Link>
        </div>
      )}
    </div>
  )
}
