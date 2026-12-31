import { createClient } from '@/lib/supabase/server'
import { Overview } from '@/components/admin/Overview'

async function getDashboardData() {
  const supabase = await createClient()
  const dayAgo = new Date(Date.now() - 86400000).toISOString()

  const [
    { count: totalProjects },
    { count: publishedProjects },
    { count: unreadMessages },
    { count: publishedPosts },
    { count: draftPosts },
    { count: failedLogins24h },
    { count: failedEmails },
    { data: recentMessages },
    { data: recentProjects },
    { data: recentPosts },
  ] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true }),
    supabase
      .from('projects')
      .select('*', { count: 'exact', head: true })
      .eq('published', true),
    supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('read', false),
    supabase
      .from('blog_posts')
      .select('*', { count: 'exact', head: true })
      .eq('published', true),
    supabase
      .from('blog_posts')
      .select('*', { count: 'exact', head: true })
      .eq('published', false),
    supabase
      .from('login_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('success', false)
      .gte('attempted_at', dayAgo),
    supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('email_sent', false),
    supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('blog_posts')
      .select('id,title,category,slug,cover_image,published')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('projects')
      .select(
        'id,title,category,slug,cover_image,published,featured,is_case_study',
      )
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  return {
    totalProjects,
    publishedProjects,
    unreadMessages,
    publishedPosts,
    draftPosts,
    failedLogins24h,
    failedEmails,
    recentMessages,
    recentProjects,
    recentPosts,
  }
}

export default async function DashboardPage() {
  return <Overview data={await getDashboardData()} />
}
