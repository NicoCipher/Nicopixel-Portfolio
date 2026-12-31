import { createPublicClient } from '@/lib/supabase/static'
import { WorkGallery } from '@/components/sections/WorkGallery'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Work',
  description:
    'Selected brand identity, events design, and print collateral projects by Nicopixel — a Lagos-based graphic design studio.',
  alternates: { canonical: 'https://nicopixel.vercel.app/work' },
}

export default async function WorkPage() {
  const supabase = createPublicClient()
  const { data: projects } = await supabase
    .from('projects')
    .select('id,slug,title,category,images,cover_image')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('id')

  return <WorkGallery projects={projects || []} />
}
