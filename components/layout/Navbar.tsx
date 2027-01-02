'use client'
import { PixelMark } from '@/components/ui/PixelMark'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { trackEvent } from '@/lib/analytics'
import './navigation.css'

const primary = [
  ['/work', 'Work'],
  ['/services', 'Services'],
  ['/about', 'About'],
]
const destinations = [
  ['/', 'Home'],
  ...primary,
  ['/case-studies', 'Case studies'],
  ['/blog', 'Insights'],
  ['/contact', 'Contact'],
]

export function Navbar({
  settings,
}: {
  settings?: Record<string, string | null>
}) {
  const path = usePathname()
  // The original CMS asset embeds the retired crimson palette.
  const customLogo =
    settings?.logo_url &&
    !settings.logo_url.includes('/logo_url-1781792820378.svg')
      ? settings.logo_url
      : null
  const menu = useRef<HTMLDialogElement>(null)
  const active = (href: string) =>
    path === href || path.startsWith(href + '/') ? 'page' : undefined
  const close = () => menu.current?.close()
  useEffect(() => {
    menu.current?.close()
  }, [path])
  const over =
    path === '/' ||
    path === '/about' ||
    path === '/case-studies' ||
    path === '/blog' ||
    path.startsWith('/blog/') ||
    path === '/contact' ||
    path === '/work' ||
    path.startsWith('/work/')
  return (
    <>
      <div className={'np-dock' + (over ? ' np-over' : '')}>
        <nav aria-label="Main">
          <Link
            href="/"
            className="np-home"
            aria-label="Nicopixel home"
            aria-current={active('/')}
          >
            {customLogo ? (
              <Image
                src={customLogo}
                alt=""
                width={36}
                height={30}
                unoptimized
              />
            ) : (
              <span className="np-nav-symbol" aria-hidden="true" />
            )}
          </Link>
          <div className="np-links">
            {primary.map(([href, title]) => (
              <Link key={href} href={href} aria-current={active(href)}>
                {title}
              </Link>
            ))}
          </div>
          <Link
            className="np-hire"
            href="/contact"
            onClick={() => trackEvent('nav_cta_clicked', path)}
          >
            Start a project <span aria-hidden="true">↗</span>
          </Link>
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
          >
            <i />
          </button>
        </nav>
      </div>
      <dialog ref={menu} className="np-menu" aria-label="Site navigation">
        <header>
          <Link
            href="/"
            onClick={close}
            aria-label="Nicopixel home"
            className="menu-mark"
          >
            <PixelMark />
          </Link>
          <ThemeToggle />
          <button aria-label="Close menu" onClick={close}>
            ×
          </button>
        </header>
        <nav aria-label="All pages">
          {destinations.map(([href, title], i) => (
            <Link
              href={href}
              key={href}
              aria-current={active(href)}
              onClick={close}
            >
              <small>0{i + 1}</small>
              {title}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
        <footer>
          <span>{settings?.contact_location || 'Lagos, Nigeria'}</span>
          {['instagram', 'behance', 'linkedin', 'tiktok', 'twitter'].map(
            (key) =>
              settings?.[key] && settings[key + '_enabled'] !== 'false' ? (
                <a
                  key={key}
                  href={settings[key] as string}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {key} ↗
                </a>
              ) : null,
          )}
        </footer>
      </dialog>
    </>
  )
}
