'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function ClearSecurityLogsButton() {
  const [open, setOpen] = useState(false)
  const [clearing, setClearing] = useState(false)
  const router = useRouter()

  const handleClear = async (period: '30days' | '90days' | 'all') => {
    const label = period === 'all' ? 'ALL security logs' : `logs older than ${period === '30days' ? '30' : '90'} days`
    if (!confirm(`Clear ${label}? This cannot be undone.`)) return
    setClearing(true)
    const supabase = createClient()

    const now = new Date()
    const cutoffs: Record<string, string | null> = {
      '30days': new Date(now.getTime() - 30 * 86400000).toISOString(),
      '90days': new Date(now.getTime() - 90 * 86400000).toISOString(),
      all: null,
    }
    const cutoff = cutoffs[period]

    if (cutoff) {
      const { error: e1 } = await supabase.from('activity_log').delete().lt('created_at', cutoff)
      const { error: e2 } = await supabase.from('login_attempts').delete().lt('attempted_at', cutoff)
      if (e1 || e2) alert(`Some logs couldn't be cleared: ${e1?.message || e2?.message}`)
    } else {
      const { error: e1 } = await supabase.from('activity_log').delete().neq('id', '00000000-0000-0000-0000-000000000000')
      const { error: e2 } = await supabase.from('login_attempts').delete().neq('id', '00000000-0000-0000-0000-000000000000')
      if (e1 || e2) alert(`Some logs couldn't be cleared: ${e1?.message || e2?.message}`)
    }

    setClearing(false)
    setOpen(false)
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
        cursor: 'pointer',
      }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--desk-accent)'; e.currentTarget.style.color = 'var(--desk-accent)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--desk-line)'; e.currentTarget.style.color = 'var(--desk-muted)' }}
      >
        Manage Logs ↓
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
          <div style={{
            position: 'absolute', top: '100%', right: 0, marginTop: 4,
            background: 'var(--desk-surface)', border: '1px solid var(--desk-line)',
            zIndex: 50, minWidth: 220,
          }}>
            {[
              { key: '30days', label: 'Clear logs older than 30 days' },
              { key: '90days', label: 'Clear logs older than 90 days' },
              { key: 'all', label: 'Clear everything', danger: true },
            ].map(opt => (
              <button key={opt.key} onClick={() => handleClear(opt.key as '30days' | '90days' | 'all')}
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
                  cursor: 'pointer',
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
