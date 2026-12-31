import { createPublicClient } from '@/lib/supabase/static'
import Link from 'next/link'
import { Portrait } from './Portrait'
import './about.css'
import { AnimatedStat } from '@/components/ui/AnimatedStat'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Meet Taiwo Olumide, the graphic designer behind Nicopixel — a Lagos-based studio building brand identity, events design, and print collateral.',
  alternates: { canonical: 'https://nicopixel.vercel.app/about' },
}

export default async function AboutPage() {
  const supabase = createPublicClient()
  const { data: about } = await supabase
    .from('about_content')
    .select('*')
    .single()
  const { data: settingsRows } = await supabase
    .from('site_settings')
    .select('key, value')
  const { data: milestones } = await supabase
    .from('career_milestones')
    .select('*')
    .eq('active', true)
    .order('sort_year', { ascending: false })
    .order('sort_order', { ascending: true })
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
            I’m the designer behind Nicopixel. I work in{' '}
            {location.split(',')[0]}, across brand identity, events and print.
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
          <p>
            {bio &&
            !bio.startsWith(
              'Lagos-based graphic designer crafting brand identities, event visuals, and print collateral',
            )
              ? bio
              : 'I like to see how an idea holds up at different sizes. Take Ephanie Couture. Put the mark next to a portrait, then shrink it down to a swing tag. It still has to feel like the same label.'}
          </p>
          <Link href="/work">See my work ↗</Link>
        </div>
      </section>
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
        <section className="to-list">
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
                </article>
              ))}
          </div>
        </section>
      )}
      <section className="to-list">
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
