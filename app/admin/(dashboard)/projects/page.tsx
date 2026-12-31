import { createClient } from '@/lib/supabase/server'
import { Library } from '@/components/admin/Publication'
export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: projects } = await supabase
    .from('projects')
    .select(
      'id, title, category, featured, published, sort_order, slug, cover_image, is_case_study',
    )
    .order('sort_order', { ascending: true })

  return <Library projects={projects ?? []} />
}
