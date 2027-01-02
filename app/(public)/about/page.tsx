import Image from '@/components/ui/Artwork'
import { createPublicClient } from '@/lib/supabase/static'
import Link from 'next/link'
import { Portrait } from './Portrait'
import './about.css'
import { AnimatedStat } from '@/components/ui/AnimatedStat'

import type { Metadata } from 'next'

import {pagePreview} from '@/lib/seo'
export const metadata: Metadata = {
  ...pagePreview('about','Meet Taiwo Olumide, the graphic designer behind Nicopixel — a Lagos-based studio building brand identity, events design, and print collateral.'),
  title: 'About',
  description:
    'Meet Taiwo Olumide, the graphic designer behind Nicopixel — a Lagos-based studio building brand identity, events design, and print collateral.',
  alternates: { canonical: 'https://nicopixel.vercel.app/about' },
}

export default async function AboutPage() {
  const supabase = createPublicClient()
  const [
    { data: about },
    { data: settingsRows },
    { data: milestones },
    { data: practice },
    { data: example },
  ] = await Promise.all([
    supabase.from('about_content').select('*').single(),
    supabase.from('site_settings').select('key, value'),
    supabase
      .from('career_milestones')
      .select('*')
      .eq('active', true)
      .order('sort_year', { ascending: false })
      .order('sort_order', { ascending: true }),
    supabase
      .from('projects')
      .select('title,slug,cover_image,created_at')
      .eq('published', true)
      .not('cover_image', 'is', null)
      .order('created_at', { ascending: false }),
    supabase
      .from('projects')
      .select('title,slug,cover_image,images')
      .eq('slug', 'ephanie-couture-brand-identity')
      .eq('published', true)
      .maybeSingle(),
  ])
  const artwork = Array.from(
    new Set<string>(
      [
        example?.cover_image,
        example?.images?.[1],
        ...(example?.images ?? []),
      ].filter(Boolean),
    ),
  ).slice(0, 2)
  const settings: Record<string, string> = {}
  settingsRows?.forEach((r: { key: string; value: string | null }) => {
    settings[r.key] = r.value ?? ''
  })

  // Stats pulled from site_settings — same source as homepage so they always match
  const stats = [
    {
      num: settings.hero_stat_1_num || '4+',
      label: settings.hero_stat_1_label || 'Years of practice',
    },
    {
      num: settings.hero_stat_2_num || '80+',
      label: settings.hero_stat_2_label || 'Projects delivered',
    },
    {
      num: settings.hero_stat_3_num || '40+',
      label: settings.hero_stat_3_label || 'Clients served',
    },
    { num: '3', label: 'Core disciplines' },
  ]

  const disciplines = [
    {
      num: '01',
      title: about?.discipline_1_title || 'Brand Identity',
      desc:
        about?.discipline_1_desc ||
        'Logos, visual systems, brand guidelines, and the full identity toolkit — built to last and scale.',
    },
    {
      num: '02',
      title: about?.discipline_2_title || 'Events Design',
      desc:
        about?.discipline_2_desc ||
        'Invitation suites, programmes, signage, and everything in between. Every touchpoint considered.',
    },
    {
      num: '03',
      title: about?.discipline_3_title || 'Print & Editorial',
      desc:
        about?.discipline_3_desc ||
        'Packaging, magazines, brochures, and collateral. Design that holds up in the physical world.',
    },
  ]

  const name = about?.headline?.trim() || 'Taiwo Olumide'
  const location = settings.contact_location || 'Lagos, Nigeria'
  const bio = about?.bio?.trim()
  const useExample = example && artwork.length === 2
  const story =
    bio &&
    !bio.startsWith(
      'Lagos-based graphic designer crafting brand identities, event visuals, and print collateral',
    )
      ? bio
      : useExample
        ? 'I like to shrink a logo until I can see what survives. On the Ephanie Couture swing tag, the lettering gets tiny. The loop is still the first thing you notice.'
        : 'I like to see how an idea holds up at different sizes. A mark that fills a shop window should feel just as distinctive on a small label.'
  return (
    <div className="taiwo">
      <section className="to-cover">
        <div className="to-name">
          <div className="to-kicker">
            Behind Nicopixel <i /> {location}
          </div>
          <h1
            style={{
              fontSize: name.length > 15 ? 'clamp(44px,7vw,136px)' : undefined,
            }}
          >
            {name}
          </h1>
          <p>
            I’m a graphic designer based in {location.split(',')[0]}. I design
            identities, event graphics and print, from the first sketch to the
            final piece.
          </p>
        </div>
        <Portrait src={about?.profile_image || '/brand/taiwo.webp'} />
      </section>
      <section className="to-story">
        <svg viewBox="0 0 11 11" aria-hidden="true">
          <path d="M5 0h1v4h1V3h1V2h1V1h1v2H9v1H8v1h3v1H7v1h1v1h1v1h1v1H8V9H7V8H6v3H5V7H4v1H3v1H2v1H1V8h1V7h1V6H0V5h4V4H3V3H2V2H1V1h2v1h1v1h1Z" />
        </svg>
        <blockquote>
          “
          {about?.pull_quote ||
            'Every brand has a story worth telling well. I make sure it gets told.'}
          ”
        </blockquote>
        <div>
          <p>{story}</p>
          <Link href={useExample ? '/work/' + example.slug : '/work'}>
            {useExample ? 'Explore ' + example.title : 'See my work'} ↗
          </Link>
        </div>
      </section>
      {useExample && (
        <div className="to-spread">
          <Link
            href={'/work/' + example.slug}
            aria-label={'View ' + example.title}
          >
            {artwork.map((src, i) => (
              <figure key={src}>
                <div>
                  <Image
                    src={src}
                    alt={example.title + ' identity detail ' + (i + 1)}
                    fill
                    sizes="(max-width:760px) 70vw, 50vw"
                  />
                </div>
                <figcaption>
                  0{i + 1} / {i === 0 ? example.title : 'Swing tag'}
                </figcaption>
              </figure>
            ))}
          </Link>
        </div>
      )}
      <section className="to-numbers">
        {stats.map((s) => (
          <div key={s.label}>
            <AnimatedStat
              value={s.num}
              label={s.label}
              numClass="to-value"
              labelClass="to-label"
            />
          </div>
        ))}
      </section>
      {!!milestones?.length && (
        <section className="to-list to-path">
          <h2>My path</h2>
          <div>
            {milestones
              .filter(
                (m, i, rows) =>
                  rows.findIndex(
                    (r) =>
                      r.date_range === m.date_range &&
                      r.title === m.title &&
                      r.subtitle === m.subtitle,
                  ) === i,
              )
              .map((m) => (
                <article key={m.id}>
                  <small>{m.date_range}</small>
                  <h3>{m.title}</h3>
                  <strong>{m.subtitle}</strong>
                  <p>{m.description}</p>
                  {/nicopixel/i.test(m.subtitle || '') && (
                    <div className="to-archive">
                      {practice
                        ?.filter((p) => {
                          const year = Number(p.created_at.slice(0, 4))
                          const years = m.date_range.match(/\d{4}/g)
                          return (
                            years &&
                            year >= Number(years[0]) &&
                            year <= Number(years[1] || new Date().getFullYear())
                          )
                        })
                        .slice(0, 9)
                        .map((p) => (
                          <Link key={p.slug} href={'/work/' + p.slug}>
                            <Image
                              alt={p.title}
                              src={p.cover_image}
                              fill
                              sizes="(max-width:760px) 42vw, 16vw"
                            /><span>{p.title}</span>
                          </Link>
                        ))}
                    </div>
                  )}
                </article>
              ))}
          </div>
        </section>
      )}
      <section className="to-list to-practice">
        <h2>My practice</h2>
        <div>
          {disciplines.map((d) => (
            <article key={d.num}>
              <small>{d.num}</small>
              <h3>{d.title}</h3>
              <p>{d.desc}</p>
            </article>
          ))}
          {!!about?.tools?.length && (
            <p className="to-tools">{about.tools.join('  /  ')}</p>
          )}
          <Link href="/services">Explore services ↗</Link>
        </div>
      </section>
    </div>
  )
}
