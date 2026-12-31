import { createClient } from '@/lib/supabase/server'
import { Library } from '@/components/admin/Publication'
export default async function AdminBlogPage() {
  const supabase = await createClient()
  const { data: posts } = await supabase
    .from('blog_posts')
    .select('id,title,category,published,slug,cover_image')
    .order('created_at', { ascending: false })

  return <Library posts={posts ?? []} />
}
