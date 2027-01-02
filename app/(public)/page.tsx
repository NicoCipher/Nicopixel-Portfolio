import { Ticker } from '@/components/studio/Ticker'
import { StudioStory } from '@/components/studio/StudioStory'
import { createPublicClient } from '@/lib/supabase/static'
import { Practice } from '@/components/studio/Practice'
import type { Project } from '@/types'
import { Studio } from '@/components/studio/Studio'
export default async function HomePage() {
  const supabase = createPublicClient()

  const [
    { data: projects },
    { data: settingsRows },
    { data: services },
    { data: whyItems },
    { data: testimonials },
    { data: samples },
  ] = await Promise.all([
    supabase
      .from('projects')
      .select('*')
      .eq('published', true)
      .eq('featured', true)
      .order('sort_order')
      .limit(3),
    supabase.from('site_settings').select('key, value'),
    supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .order('sort_order'),
    supabase.from('why_items').select('*').order('sort_order'),
    supabase
      .from('testimonials')
      .select('*')
      .eq('active', true)
      .order('sort_order'),
    supabase
      .from('projects')
      .select('slug,title,category,cover_image,images')
      .eq('published', true)
      .order('sort_order'),
  ])

  const s: Record<string, string> = {}
  settingsRows?.forEach((r: { key: string; value: string | null }) => {
    s[r.key] = r.value ?? ''
  })

  const stats = [
    {
      num: s.hero_stat_1_num || '5+',
      label: s.hero_stat_1_label?.replace(/^experience$/i, 'Years') || 'Years',
    },
    {
      num: s.hero_stat_2_num || '40+',
      label: s.hero_stat_2_label || 'Projects',
    },
    {
      num: s.hero_stat_3_num || '20+',
      label: s.hero_stat_3_label || 'Clients',
    },
  ]

  return (
    <>
      <Studio
        title={s.hero_title || 'Nicopixel'}
        eyebrow={
          s.hero_eyebrow ||
          (s.hero_subtitle || 'Graphic designer') + ' / Lagos, Nigeria'
        }
        description={
          s.hero_sub ||
          'I design brand identities, event graphics and print for businesses in Lagos and beyond.'
        }
        projects={(projects as Project[] | null) ?? []}
      />
      <Practice
        stats={stats}
        services={services ?? []}
        projects={projects ?? []}
        samples={samples ?? []}
      />

      <aside className="designer-note">
        <small>From my desk</small>
        <p>
          {s.designer_note ||
            [
              'A mark has to hold its own on a swing tag and a billboard.',
              'Strip a logo back to one colour. Every line has to earn its place.',
              'Paper is part of the palette. The same ink changes on a different stock.',
            ][Math.floor(new Date().getTime() / 86400000) % 3]}
        </p>
      </aside>
      <StudioStory
        samples={samples ?? []}
        title={s.why_title || 'Design that works'}
        subtitle={s.why_subtitle || 'as hard as you do.'}
        reasons={whyItems ?? []}
        testimonials={testimonials ?? []}
      />
      <Ticker />
    </>
  )
}
