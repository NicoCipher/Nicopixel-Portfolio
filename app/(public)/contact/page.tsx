import { rateKeys } from '@/lib/estimate'
import { createPublicClient } from '@/lib/supabase/static'
import type { Metadata } from 'next'
import { ContactPageClient } from '@/components/sections/ContactPageClient'
import { createSocialMetadata } from '@/lib/seo'

// Render the chosen enquiry or booking mode in the first response.
export const dynamic = 'force-dynamic'

const socialDescription =
  'Start a brand identity, events design, or print project with Nicopixel. Based in Lagos, Nigeria and available for projects locally and globally.'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Nicopixel for brand identity, events design, and print collateral projects in Lagos and beyond. Send a message or book a free discovery call.',
  alternates: { canonical: 'https://nicopixel.vercel.app/contact' },
  ...createSocialMetadata({
    title: 'Start a Graphic Design Project | Nicopixel',
    description: socialDescription,
    path: '/contact',
    image: '/share/contact',
  }),
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string | string[] }>
}) {
  const { project } = await searchParams
  const reference =
    typeof project === 'string' && project.length <= 160 && project
      ? (
          await createPublicClient()
            .from('projects')
            .select('title,category,cover_image,slug')
            .eq('published', true)
            .eq('slug', project)
            .maybeSingle()
        ).data
      : null
  const { data } = await createPublicClient()
    .from('site_settings')
    .select('key,value')
    .in('key', ['email', 'contact_location', 'availability', ...rateKeys])
  const settings = Object.fromEntries(
    (data || []).map((row) => [row.key, row.value]),
  )
  return (
    <ContactPageClient
      key={reference?.slug ?? 'direct'}
      reference={reference}
      rates={settings}
      contactEmail={settings.email || 'nicocipherr@gmail.com'}
      location={settings.contact_location || 'Lagos, Nigeria'}
    />
  )
}
