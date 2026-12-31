'use client'
import Link from 'next/link'
import './finale.css'
import { usePathname } from 'next/navigation'

export function Footer({
  settings,
}: {
  settings?: Record<string, string | null>
}) {
  const year = new Date().getFullYear()
  const pathname = usePathname()
  const contact = pathname === '/contact'
  const email = settings?.email || 'nicocipherr@gmail.com'

  const ALL_SOCIALS = [
    { key: 'behance', label: 'Behance' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'tiktok', label: 'TikTok' },
    { key: 'linkedin', label: 'LinkedIn' },
    { key: 'twitter', label: 'Twitter / X' },
  ]
  const socials = ALL_SOCIALS.filter((s) => {
    const url = settings?.[s.key]
    const enabled = settings?.[`${s.key}_enabled`]
    // A saved URL with no explicit enabled flag yet defaults to shown
    // (keeps existing configured links working after this update).
    return !!url && enabled !== 'false'
  }).map((s) => ({ label: s.label, href: settings?.[s.key] as string }))

  return (
    <footer className="finale">
      <div className="finale-sky">
        <div className="finale-invite">
          {contact ? (
            <>
              <h2>
                <Link href="/work">
                  See the work <span>↗</span>
                </Link>
              </h2>
              <a href={'mailto:' + email}>{email}</a>
            </>
          ) : (
            <>
              <h2>
                <Link href="/contact">
                  Start a project <span>↗</span>
                </Link>
              </h2>
              <Link href="/contact?mode=call">Book a free call ↗</Link>
            </>
          )}
        </div>
        <div className="finale-art" aria-hidden="true">
          <div className="finale-sun" />
          <svg viewBox="0 0 200 36" preserveAspectRatio="none">
            <path
              fill="var(--np-orange)"
              d="M0 26h14v2h8v-4h4v4h8v2h20v-2h8v2h10v2h56v-2h14v-4h4v2h10v-4h10v2h6v-4h4v4h12v-2h12v12H0Z"
            />
            <path
              fill="var(--np-peach)"
              d="M16 14h2v2h-2zM24 18h2v2h-2zM60 8h2v2h-2zM150 12h2v2h-2zM182 18h2v2h-2z"
            />
          </svg>
        </div>
      </div>
      <div className="finale-base">
        <div className="finale-row">
          <nav aria-label="Footer">
            <Link href="/work">Work</Link>
            <Link href="/services">Services</Link>
            <Link href="/about">About</Link>
            <Link href="/case-studies">Case studies</Link>
            <Link href="/blog">Insights</Link>
          </nav>
          <button
            type="button"
            onClick={() => {
              document
                .querySelector<HTMLElement>('.np-home')
                ?.focus({ preventScroll: true })
              window.scrollTo({
                top: 0,
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
              })
            }}
          >
            Back to top ↑
          </button>
        </div>
        <Link href="/" className="finale-mark" aria-label="Nicopixel home" />
        <div className="finale-row finale-legal">
          <span suppressHydrationWarning>© {year} Nicopixel</span>
          {socials.length > 0 && (
            <div>
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.label} ↗
                </a>
              ))}
            </div>
          )}
          <div>
            <Link href="/privacy-policy">Privacy policy</Link>
            <Link href="/terms-of-service">Terms of service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
