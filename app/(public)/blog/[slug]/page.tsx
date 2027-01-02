import { createPublicClient } from '@/lib/supabase/static'
import { notFound } from 'next/navigation'
import { Cover, Byline } from '../Cover'
import Link from 'next/link'
import type { Metadata } from 'next'
import ReactMarkdown from 'react-markdown'

import { safeJsonLd } from '@/lib/safeJsonLd'

const BASE_URL = 'https://nicopixel.vercel.app'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = createPublicClient()
  const { data: post } = await supabase
    .from('blog_posts')
    .select('title, excerpt, cover_image, seo_title, seo_description')
    .eq('slug', slug)
    .eq('published', true)
    .single()

  if (!post) return { title: 'Post Not Found' }

  const title = post.seo_title || `${post.title} — Nicopixel`
  const description =
    post.seo_description ||
    post.excerpt ||
    'Insights on branding and design from Nicopixel.'

  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      url: `${BASE_URL}/blog/${slug}`,
      images: [
        {
          url: `${BASE_URL}/share/blog/${slug}`,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: { card: 'summary_large_image', title, description, images:[`${BASE_URL}/share/blog/${slug}`] },
    alternates: { canonical: `${BASE_URL}/blog/${slug}` },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = createPublicClient()

  const { data: post } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .single()

  if (!post) notFound()

  const { data: related } = await supabase
    .from('blog_posts')
    .select('id, title, slug, cover_image, category')
    .eq('published', true)
    .eq('category', post.category)
    .neq('id', post.id)
    .limit(3)

  const postUrl = `${BASE_URL}/blog/${slug}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
        headline: post.title,
        description: post.excerpt,
        image: post.cover_image,
        datePublished: post.published_at,
        dateModified: post.updated_at,
        author: { '@id': `${BASE_URL}/#founder` },
        publisher: { '@id': `${BASE_URL}/#business` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Insights',
            item: `${BASE_URL}/blog`,
          },
          { '@type': 'ListItem', position: 3, name: post.title, item: postUrl },
        ],
      },
    ],
  }

  const minutes = Math.max(
    1,
    Math.ceil((post.content || '').trim().split(/\s+/).length / 220),
  )
  return (
    <article className="journal entry">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Link className="ink-back" href="/blog">
        ← All insights
      </Link>
      <header className="entry-head">
        <div>
          <Byline post={post} />
          <h1>{post.title}</h1>
          <p>Taiwo Olumide　·　{minutes} min read</p>
        </div>
        <Cover post={post} priority />
      </header>
      <div className="ink-page">
        <div className="ink-text">
          <ReactMarkdown>{post.content}</ReactMarkdown>
          <Link className="ink-back" href="/blog">
            ← All insights
          </Link>
        </div>
      </div>
      {!!related?.length && (
        <nav className="ink-more" aria-label="More articles">
          <h2>Keep reading</h2>
          {related.map((r) => (
            <Link key={r.id} href={'/blog/' + r.slug}>
              {r.title} ↗
            </Link>
          ))}
        </nav>
      )}
    </article>
  )
}
