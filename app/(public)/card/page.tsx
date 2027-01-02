import { createPublicClient } from '@/lib/supabase/static'
import { createSocialMetadata } from '@/lib/seo'
import { Card } from './Card'
const title = 'Taiwo Olumide · Graphic Designer in Lagos'
const description =
  'Save the Nicopixel contact card or start a brand, event or print design project.'
export const metadata = {
  title,
  description,
  alternates: { canonical: '/card' },
  ...createSocialMetadata({
    title,
    description,
    path: '/card',
    image: '/share/card',
  }),
}
export default async function CardPage() {
  const { data } = await createPublicClient()
    .from('site_settings')
    .select('key,value')
    .in('key', ['email', 'availability', 'contact_location'])
  const settings = Object.fromEntries((data || []).map((r) => [r.key, r.value]))
  return (
    <Card
      email={settings.email || 'nicocipherr@gmail.com'}
      location={settings.contact_location || 'Lagos, Nigeria'}
      availability={settings.availability}
    />
  )
}
