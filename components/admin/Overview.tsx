import Link from 'next/link'
import { EntryLink } from './Publication'
type Entry = React.ComponentProps<typeof EntryLink>['item']
type Data = {
  totalProjects: number | null
  publishedProjects: number | null
  publishedPosts: number | null
  draftPosts: number | null
  unreadMessages: number | null
  failedEmails: number | null
  failedLogins24h: number | null
  recentProjects: Entry[] | null
  recentPosts: Entry[] | null
  recentMessages:
    | {
        id: string
        name: string
        subject: string | null
        message: string
        read: boolean
        created_at: string
      }[]
    | null
}
export function Overview({ data: d }: { data: Data }) {
  const stats = [
    [
      'Projects',
      d.totalProjects,
      'projects',
      (d.publishedProjects ?? '–') + ' live',
    ],
    ['Posts', d.publishedPosts, 'blog', 'Live'],
    ['Draft posts', d.draftPosts, 'blog', 'Unpublished'],
    ['Inbox', d.unreadMessages, 'messages', 'Unread'],
  ] as const
  return (
    <section className="desk-page">
      <header className="desk-head">
        <h1>Studio desk</h1>
        <Link href="/admin/blog/new">+ Write post</Link>
        <Link className="desk-action" href="/admin/projects/new">
          + New project
        </Link>
      </header>
      {(d.failedLogins24h ?? 0) > 3 && (
        <Link className="desk-alert" href="/admin/security">
          {d.failedLogins24h} failed login attempts in 24 hours ↗
        </Link>
      )}
      {!!d.failedEmails && (
        <Link className="desk-alert" href="/admin/messages">
          {d.failedEmails} message notifications failed ↗
        </Link>
      )}
      <div className="desk-stats">
        {stats.map(([name, n, path, detail]) => (
          <Link key={name} href={'/admin/' + path}>
            <small>{name} ↗</small>
            <strong>{n ?? '–'}</strong>
            {detail}
          </Link>
        ))}
      </div>
      <div className="desk-columns">
        {(
          [
            ['Projects', 'projects', d.recentProjects],
            ['Insights', 'blog', d.recentPosts],
          ] as const
        ).map(([title, route, items]) => (
          <section key={title}>
            <h2>
              {title}
              <Link href={'/admin/' + route}>View all ↗</Link>
            </h2>
            {items?.map((item) => (
              <EntryLink key={item.id} item={item} route={route} />
            ))}
            {!items?.length && <p>No entries yet.</p>}
          </section>
        ))}
      </div>
      <h2>
        Latest messages<Link href="/admin/messages">Inbox ↗</Link>
      </h2>
      {d.recentMessages?.map((m) => (
        <Link key={m.id} className="desk-row" href="/admin/messages">
          <b>
            {m.read ? '' : '● '}
            {m.name}
          </b>
          <span>{m.subject || m.message.slice(0, 50)}</span>
          <small>{new Date(m.created_at).toLocaleDateString('en-GB')}</small>
        </Link>
      ))}
      {!d.recentMessages?.length && <p>No messages yet.</p>}
    </section>
  )
}
