'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function ClearAnalyticsButton() {
  const [open, setOpen] = useState(false)
  const [clearing, setClearing] = useState(false)
  const router = useRouter()

  const handleClear = async (period: 'today' | '7days' | '30days' | 'all') => {
    if (!confirm(`Clear ${period === 'all' ? 'ALL' : period} analytics data? This cannot be undone.`)) return
    setClearing(true)
    const supabase = createClient()

    const now = new Date()
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000).toISOString()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000).toISOString()

    const cutoffs: Record<string, string | null> = {
      today: todayStart,
      '7days': sevenDaysAgo,
      '30days': thirtyDaysAgo,
      all: null,
    }

    const cutoff = cutoffs[period]
    const { error } = cutoff
      ? await supabase.from('page_views').delete().gte('created_at', cutoff)
      : await supabase.from('page_views').delete().neq('id', '00000000-0000-0000-0000-000000000000')

    setClearing(false)
    setOpen(false)
    if (error) { alert(`Couldn't clear analytics: ${error.message}`); return }
    router.refresh()
  }

  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(!open)} style={{
        padding: '10px 20px',
        background: 'transparent',
        border: '1px solid var(--desk-line)',
        color: 'var(--desk-muted)',
        fontSize: 11, fontWeight: 600,
        letterSpacing: '0.12em', textTransform: 'uppercase',
        fontFamily: 'inherit',
        transition: 'border-color 0.2s, color 0.2s',
      }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--desk-accent)'; e.currentTarget.style.color = 'var(--desk-accent)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--desk-line)'; e.currentTarget.style.color = 'var(--desk-muted)' }}
      >
        Clear Data ↓
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
          <div style={{
            position: 'absolute', top: '100%', right: 0, marginTop: 4,
            background: 'var(--desk-surface)', border: '1px solid var(--desk-line)',
            zIndex: 50, minWidth: 180,
          }}>
            {[
              { key: 'today', label: 'Clear today' },
              { key: '7days', label: 'Clear last 7 days' },
              { key: '30days', label: 'Clear last 30 days' },
              { key: 'all', label: 'Clear everything', danger: true },
            ].map(opt => (
              <button key={opt.key} onClick={() => handleClear(opt.key as 'today' | '7days' | '30days' | 'all')}
                disabled={clearing}
                style={{
                  display: 'block', width: '100%',
                  padding: '12px 16px',
                  background: 'none', border: 'none',
                  textAlign: 'left', fontSize: 12,
                  color: opt.danger ? 'var(--desk-accent)' : 'var(--desk-muted)',
                  fontFamily: 'inherit',
                  borderBottom: '1px solid var(--desk-raised)',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--desk-bg)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}
              >
                {clearing ? 'Clearing...' : opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
