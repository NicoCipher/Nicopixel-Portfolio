'use client'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createClient as createBrowserClient } from '@/lib/supabase/client'
import { createClient } from '@/lib/supabase/client'

import { ThemeToggle } from '@/components/ui/ThemeToggle'
const groups = [
  ['Studio', 'dashboard', 'analytics', 'messages'],
  ['Publishing', 'projects', 'blog'],
  ['Website', 'homepage', 'services', 'about'],
  ['System', 'settings', 'security'],
]
function SidebarLinks({
  pathname,
  onClose,
  onLogout,
}: {
  pathname: string
  onClose: () => void
  onLogout: () => void
}) {
  return (
    <div className="desk-nav">
      <header>
        <SidebarLogo />
        <ThemeToggle />
      </header>
      <nav>
        {groups.map(([label, ...paths]) => (
          <section key={label}>
            <small>{label}</small>
            {paths.map((path) => {
              const href = '/admin/' + path
              return (
                <Link
                  key={path}
                  href={href}
                  aria-current={
                    pathname === href || pathname.startsWith(href + '/')
                      ? 'page'
                      : undefined
                  }
                  onClick={onClose}
                >
                  {path === 'blog' ? 'Insights' : path}
                </Link>
              )
            })}
          </section>
        ))}
      </nav>
      <footer>
        <Link href="/" target="_blank">
          View site ↗
        </Link>
        <button onClick={onLogout}>Sign out</button>
      </footer>
    </div>
  )
}

function SidebarLogo() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null)

  useEffect(() => {
    const fetchLogo = async () => {
      const supabase = createBrowserClient()
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'logo_url')
        .single()
      if (data?.value) setLogoUrl(data.value)
    }
    fetchLogo()
  }, [])

  if (logoUrl) {
    return (
      <div style={{ position: 'relative', height: 28, width: 100 }}>
        <Image
          src={logoUrl}
          alt="Logo"
          fill
          style={{
            objectFit: 'contain',
            objectPosition: 'left',
            filter: 'var(--logo-filter)',
          }}
        />
      </div>
    )
  }
  return (
    <span
      style={{
        fontFamily: 'NPBody, sans-serif',
        fontSize: 18,
        fontWeight: 600,
        color: 'var(--desk-ink)',
        letterSpacing: '0.02em',
      }}
    >
      Nicopixel
    </span>
  )
}

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    try {
      localStorage.removeItem('np_admin_login_time')
      localStorage.removeItem('np_admin_last_active')
    } catch {
      /* ignore */
    }
    router.push('/admin/login')
  }

  return (
    <>
      {/* Desktop */}
      <aside
        className="admin-desk"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: 240,
          background: 'var(--desk-surface)',
          borderRight: '1px solid var(--desk-line)',
          zIndex: 50,
        }}
      >
        <SidebarLinks
          pathname={pathname}
          onClose={() => {}}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile topbar */}
      <div
        className="admin-mob"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 56,
          background: 'var(--desk-surface)',
          borderBottom: '1px solid var(--desk-line)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          zIndex: 50,
        }}
      >
        <span
          style={{
            fontFamily: 'NPBody, sans-serif',
            fontSize: 16,
            fontWeight: 600,
            color: 'var(--desk-ink)',
          }}
        >
          Nicopixel Admin
        </span>
        <button
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--desk-ink)',
            padding: 4,
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            {mobileOpen ? (
              <>
                <line x1="4" y1="4" x2="20" y2="20" />
                <line x1="20" y1="4" x2="4" y2="20" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            top: 56,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'var(--desk-surface)',
            zIndex: 49,
            overflowY: 'auto',
          }}
        >
          <SidebarLinks
            pathname={pathname}
            onClose={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      )}

      <style>{`
        .s-link:hover { color: var(--desk-ink) !important; background: var(--desk-raised) !important; }
        .admin-desk { display: flex !important; }
        .admin-mob { display: none !important; }
        @media(max-width: 900px) {
          .admin-desk { display: none !important; }
          .admin-mob { display: flex !important; }
        }
      `}</style>
    </>
  )
}
