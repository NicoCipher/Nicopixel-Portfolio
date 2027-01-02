'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import './finale.css'
import { usePathname } from 'next/navigation'

const lagosTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Lagos',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function LagosClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    let timer: number
    const tick = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      setTime(lagosTime.format(new Date()))
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000))
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return (
    <span className="finale-clock" title="Local time in Lagos">
      {time || '--:--:--'} WAT
    </span>
  )
}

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
        <div className="finale-location">
          <i aria-hidden="true" />
          {settings?.contact_location || 'Lagos, Nigeria'}
          <LagosClock />
        </div>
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
              <div className="finale-contact">
                <a href={'mailto:' + email}>{email}</a>
                <Link href="/contact?mode=call">Book a free call ↗</Link>
              </div>
            </>
          )}
        </div>
        <div
          className="finale-art"
          aria-hidden="true"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty(
              '--sun-x',
              ((e.clientX - rect.left) / rect.width - 0.5) * 45 + '%',
            )
          }}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty(
              '--sun-x',
              ((e.clientX - rect.left) / rect.width - 0.5) * 45 + '%',
            )
          }}
          onPointerLeave={(e) =>
            e.currentTarget.style.removeProperty('--sun-x')
          }
        >
          <div className="finale-sun" />
          <svg
            viewBox="0 0 1200 220"
            preserveAspectRatio="none"
            fill="currentColor"
          >
            <g className="lagoon">
              <path d="M0 134h32v-17h16V90h22v40h12v-9h26v38h21v-20h19v31h43v-12h22v18h56v18H0ZM907 188v-14h36v-25h25v13h28v-28h15v-12h28v42h33v-42h16V94h10v-8h12v8h9v47h21v-22h15v-18h24v41h21v52H907Z" />
              <g fill="none" stroke="currentColor" strokeWidth="1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                  <path
                    key={i}
                    d={`M${24 + i * 29} 165 L319 ${33 + i * 6} L${645 - i * 31} 165`}
                  />
                ))}
              </g>
              <path d="M302 195L316 24h6l15 171h-10l-8-101-7 101ZM0 163h1200v6H0z" />
              {Array.from({ length: 15 }, (_, i) => (
                <path key={i} d={`M${36 + i * 80} 167h10v32h-10z`} />
              ))}
              <path d="M0 191h96v7h224v-4h128v8h312v-6h224v-5h216v30H0Z" />
            </g>
            <path
              fill="var(--np-orange)"
              d="M0 194h92v6h144v-4h100v8h100v3h313v-4h83v-5h162v-5h125v-8h81v36H0Z"
            />
            <g fill="var(--np-peach)">
              <path d="M117 75h8v8h-8zM216 52h5v5h-5zM816 38h7v7h-7zM920 102h5v5h-5zM1066 54h9v9h-9z" />
            </g>
          </svg>
        </div>
      </div>
      <div className="finale-base">
        <div className="finale-row finale-directory">
          <nav aria-label="Footer">
            <small>Explore</small>
            <Link href="/work">Work</Link>
            <Link href="/services">Services</Link>
            <Link href="/about">About</Link>
            <Link href="/case-studies">Case studies</Link>
            <Link href="/blog">Insights</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/card">Contact card ↗</Link>
          </nav>
          {socials.length > 0 && (
            <div className="finale-socials">
              <small>Follow</small>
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
          <div>
            <Link href="/privacy-policy">Privacy policy</Link>
            <Link href="/terms-of-service">Terms of service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
