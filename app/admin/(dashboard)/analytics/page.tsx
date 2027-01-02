import { createClient } from '@/lib/supabase/server'
import { ClearAnalyticsButton } from '@/components/admin/ClearAnalyticsButton'

async function getAnalytics() {
  const supabase = await createClient()
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const last7  = new Date(Date.now() - 7  * 86400000).toISOString()
  const last30 = new Date(Date.now() - 30 * 86400000).toISOString()

  const [
    { count: totalViews },
    { count: todayViews },
    { count: weekViews },
    { count: monthViews },
    { data: last30Data },
    { data: allData },
    { data: conversionData },
  ] = await Promise.all([
    supabase.from('page_views').select('*', { count: 'exact', head: true }).not('path', 'like', '/_event/%'),
    supabase.from('page_views').select('*', { count: 'exact', head: true }).not('path', 'like', '/_event/%').gte('created_at', today),
    supabase.from('page_views').select('*', { count: 'exact', head: true }).not('path', 'like', '/_event/%').gte('created_at', last7),
    supabase.from('page_views').select('*', { count: 'exact', head: true }).not('path', 'like', '/_event/%').gte('created_at', last30),
    supabase.from('page_views').select('path, visitor_id, device_type, created_at').not('path', 'like', '/_event/%').gte('created_at', last30),
    supabase.from('page_views').select('visitor_id, device_type').not('path', 'like', '/_event/%').gte('created_at', last30),
    // Conversion events (contact form submissions, completed bookings) are
    // logged as synthetic "/_event/<name>" paths in the same table rather
    // than a separate one, so they need their own filtered query here —
    // otherwise they'd silently inflate the page-view counts above.
    supabase.from('page_views').select('path, created_at').like('path', '/_event/%').gte('created_at', last30),
  ])

  // Unique visitors (last 30 days)
  const uniqueVisitors = new Set(allData?.filter(v => v.visitor_id).map((v: { visitor_id: string }) => v.visitor_id)).size

  // Device breakdown
  const devices: Record<string, number> = { desktop: 0, mobile: 0, tablet: 0, unknown: 0 }
  allData?.forEach((v: { device_type: string | null }) => {
    const d = v.device_type || 'unknown'
    devices[d] = (devices[d] || 0) + 1
  })

  // Top pages
  const pathCounts: Record<string, number> = {}
  last30Data?.forEach((v: { path: string }) => { pathCounts[v.path] = (pathCounts[v.path] || 0) + 1 })
  const topPages = Object.entries(pathCounts).sort(([,a],[,b]) => b - a).slice(0, 8)

  // Daily views (last 14 days)
  const daily: Record<string, number> = {}
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    const key = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    daily[key] = 0
  }
  last30Data?.forEach((v: { created_at: string }) => {
    const key = new Date(v.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    if (key in daily) daily[key]++
  })

  // Top referrers
  const refCounts: Record<string, number> = {}
  last30Data?.forEach((v: { path?: string; visitor_id?: string; device_type?: string | null; created_at?: string } & { referrer?: string }) => {
    const ref = (v as Record<string,string>).referrer
    if (ref && ref !== '' && !ref.includes('nicopixel.vercel.app')) {
      try {
        const domain = new URL(ref).hostname
        refCounts[domain] = (refCounts[domain] || 0) + 1
      } catch { /* ignore */ }
    }
  })
  const topReferrers = Object.entries(refCounts).sort(([,a],[,b]) => b - a).slice(0, 5)

  // Conversions — parse the "/_event/<name>?from=..." synthetic paths.
  // Only actual completions count toward totalConversions; clicks (like the
  // nav CTA) are top-of-funnel signal, tracked separately so they don't
  // inflate the conversion number.
  const CONVERSION_EVENTS = new Set(['contact_form_submitted', 'booking_completed'])
  const conversionCounts: Record<string, number> = {}
  const clickCounts: Record<string, number> = {}
  conversionData?.forEach((v: { path: string }) => {
    const name = v.path.replace('/_event/', '').split('?')[0]
    const bucket = CONVERSION_EVENTS.has(name) ? conversionCounts : clickCounts
    bucket[name] = (bucket[name] || 0) + 1
  })
  const rows=new Map<string,Record<string,number>>()
  function count(path:string,key:string){
    if(!/^\/work\/[^/?#]+$/.test(path))return
    const row=rows.get(path)||{views:0,palette_copy:0,project_enquiry:0,contact_form_started:0,contact_form_submitted:0}
    if(!Object.hasOwn(row,key))return
    row[key]++
    rows.set(path,row)
  }
  last30Data?.forEach(v=>count(v.path,'views'))
  conversionData?.forEach(v=>{
    const [event,query]=v.path.split('?')
    count(new URLSearchParams(query).get('from')||'',event.slice('/_event/'.length))
  })
  const engagement=[...rows].sort((a,b)=>b[1].views-a[1].views)
  const totalConversions = Object.values(conversionCounts).reduce((a, b) => a + b, 0)

  return { totalViews, todayViews, weekViews, monthViews, uniqueVisitors, devices, topPages, daily, topReferrers, conversionCounts, totalConversions, clickCounts, engagement }
}

export default async function AnalyticsPage() {
  const { totalViews, todayViews, weekViews, monthViews, uniqueVisitors, devices, topPages, daily, topReferrers, conversionCounts, totalConversions, clickCounts, engagement } = await getAnalytics()

  const dailyEntries = Object.entries(daily)
  const maxDay = Math.max(...Object.values(daily), 1)
  const totalDevices = Object.values(devices).reduce((a, b) => a + b, 0) || 1

  return (
    <div style={{ padding: '40px 48px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'NPBody, sans-serif', fontSize: 28, fontWeight: 400, color: 'var(--desk-ink)', marginBottom: 4 }}>Analytics</h1>
          <p style={{ fontSize: 13, color: 'var(--desk-muted)' }}>Real-time data from your Supabase database.</p>
        </div>
        <ClearAnalyticsButton />
      </div>
      <section style={{overflowX:'auto',marginBottom:36}}>
      <h2>Project activity · 30 days</h2>
      <p>Enquiries attributed to the project attached to the form. Counts include repeat visits.</p>
      <table style={{width:'100%',textAlign:'left',borderSpacing:'12px',fontSize:14}}>
      <thead><tr>{['Project','Views','Colours copied','Enquiry clicks','Starts','Sent','Sent / starts'].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{engagement.map(([path,row])=><tr key={path}><td>{path.slice(6)}</td><td>{row.views}</td><td>{row.palette_copy}</td><td>{row.project_enquiry}</td><td>{row.contact_form_started}</td><td>{row.contact_form_submitted}</td><td>{row.contact_form_started?Math.round(100*row.contact_form_submitted/row.contact_form_started)+'%':'—'}</td></tr>)}</tbody></table>
      {!engagement.length&&<p>No project visits recorded yet.</p>}</section>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 32 }}>
        {[
          { label: 'Today', value: todayViews ?? 0 },
          { label: 'Last 7 days', value: weekViews ?? 0 },
          { label: 'Last 30 days', value: monthViews ?? 0 },
          { label: 'All time views', value: totalViews ?? 0 },
          { label: 'Unique visitors (30d)', value: uniqueVisitors, accent: true },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--desk-surface)', border: `1px solid ${s.accent ? 'var(--desk-soft)' : 'var(--desk-line)'}`, padding: '20px 16px' }}>
            <div style={{ fontFamily: 'NPBody, sans-serif', fontSize: 30, fontWeight: 400, color: s.accent ? 'var(--desk-accent)' : 'var(--desk-ink)', lineHeight: 1, marginBottom: 8 }}>
              {s.value.toLocaleString()}
            </div>
            <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Bar chart */}
        <div style={{ background: 'var(--desk-surface)', border: '1px solid var(--desk-line)', padding: 24 }}>
          <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--desk-ink)', marginBottom: 24, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Daily Views — Last 14 Days
          </h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 100 }}>
            {dailyEntries.map(([date, count]) => (
              <div key={date} title={`${date}: ${count} views`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 4 }}>
                <div style={{
                  width: '100%', borderRadius: '2px 2px 0 0',
                  height: `${Math.max((count / maxDay) * 100, count > 0 ? 4 : 0)}%`,
                  minHeight: count > 0 ? 3 : 0,
                  background: count > 0 ? 'var(--desk-action)' : 'var(--desk-raised)',
                  transition: 'height 0.3s',
                }} />
                <span style={{ fontSize: 8, color: 'var(--desk-muted)', writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)', lineHeight: 1 }}>
                  {date.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Device breakdown */}
        <div style={{ background: 'var(--desk-surface)', border: '1px solid var(--desk-line)', padding: 24 }}>
          <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--desk-ink)', marginBottom: 24, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Devices (30d)
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { key: 'desktop', label: 'Desktop', color: 'var(--desk-accent)' },
              { key: 'mobile', label: 'Mobile', color: 'var(--desk-green)' },
              { key: 'tablet', label: 'Tablet', color: '#2196F3' },
            ].map(d => {
              const count = devices[d.key] || 0
              const pct = Math.round((count / totalDevices) * 100)
              return (
                <div key={d.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: 'var(--desk-muted)' }}>{d.label}</span>
                    <span style={{ fontSize: 12, color: 'var(--desk-ink)', fontWeight: 600 }}>{pct}% <span style={{ color: 'var(--desk-muted)', fontWeight: 400 }}>({count})</span></span>
                  </div>
                  <div style={{ height: 4, background: 'var(--desk-line)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: d.color, borderRadius: 2, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        {/* Top pages */}
        <div style={{ background: 'var(--desk-surface)', border: '1px solid var(--desk-line)', padding: 24 }}>
          <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--desk-ink)', marginBottom: 20, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Top Pages (30d)
          </h2>
          {topPages.length === 0
            ? <p style={{ fontSize: 13, color: 'var(--desk-muted)', fontStyle: 'italic' }}>No data yet.</p>
            : <div style={{ display: 'flex', flexDirection: 'column' }}>
                {topPages.map(([path, count], i) => {
                  const pct = Math.round((count / (topPages[0]?.[1] || 1)) * 100)
                  return (
                    <div key={path} style={{ padding: '10px 0', borderBottom: i < topPages.length - 1 ? '1px solid var(--desk-raised)' : 'none' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                        <span style={{ fontSize: 11, color: 'var(--desk-ink)', fontFamily: 'monospace' }}>{path || '/'}</span>
                        <span style={{ fontSize: 11, color: 'var(--desk-accent)', fontWeight: 600, flexShrink: 0, marginLeft: 8 }}>{count}</span>
                      </div>
                      <div style={{ height: 2, background: 'var(--desk-line)', borderRadius: 1, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--desk-action)', borderRadius: 1 }} />
                      </div>
                    </div>
                  )
                })}
              </div>
          }
        </div>

        {/* Top referrers */}
        <div style={{ background: 'var(--desk-surface)', border: '1px solid var(--desk-line)', padding: 24 }}>
          <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--desk-ink)', marginBottom: 20, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Top Referrers (30d)
          </h2>
          {topReferrers.length === 0
            ? <p style={{ fontSize: 13, color: 'var(--desk-muted)', fontStyle: 'italic' }}>No referrer data yet.</p>
            : <div style={{ display: 'flex', flexDirection: 'column' }}>
                {topReferrers.map(([domain, count], i) => (
                  <div key={domain} style={{ padding: '12px 0', borderBottom: i < topReferrers.length - 1 ? '1px solid var(--desk-raised)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--desk-muted)' }}>{domain}</span>
                    <span style={{ fontSize: 12, color: 'var(--desk-ink)', fontWeight: 600 }}>{count}</span>
                  </div>
                ))}
              </div>
          }
        </div>

        {/* Conversions */}
        <div style={{ background: 'var(--desk-surface)', border: '1px solid var(--desk-soft)', padding: 24 }}>
          <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--desk-ink)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Conversions (30d)
          </h2>
          <p style={{ fontSize: 10, color: 'var(--desk-muted)', marginBottom: 20 }}>Form submissions + completed bookings</p>
          <div style={{ fontFamily: 'NPBody, sans-serif', fontSize: 30, fontWeight: 400, color: 'var(--desk-accent)', lineHeight: 1, marginBottom: 4 }}>
            {totalConversions.toLocaleString()}
          </div>
          <p style={{ fontSize: 10, color: 'var(--desk-muted)', marginBottom: 18 }}>
            {monthViews ? `${((totalConversions / monthViews) * 100).toFixed(1)}% of ${monthViews.toLocaleString()} views` : 'No views yet'}
          </p>
          {Object.keys(conversionCounts).length === 0
            ? <p style={{ fontSize: 13, color: 'var(--desk-muted)', fontStyle: 'italic' }}>No conversions yet.</p>
            : <div style={{ display: 'flex', flexDirection: 'column' }}>
                {Object.entries(conversionCounts).sort(([,a],[,b]) => b - a).map(([name, count], i, arr) => (
                  <div key={name} style={{ padding: '10px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--desk-raised)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--desk-muted)' }}>{name === 'contact_form_submitted' ? 'Contact form' : name === 'booking_completed' ? 'Booking completed' : name}</span>
                    <span style={{ fontSize: 12, color: 'var(--desk-ink)', fontWeight: 600 }}>{count}</span>
                  </div>
                ))}
              </div>
          }
          {Object.keys(clickCounts).length > 0 && (
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px dashed var(--desk-line)' }}>
              <p style={{ fontSize: 9, color: 'var(--desk-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>CTA click-through (top of funnel)</p>
              {Object.entries(clickCounts).sort(([,a],[,b]) => b - a).map(([name, count]) => (
                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                  <span style={{ fontSize: 11, color: 'var(--desk-muted)' }}>{name === 'nav_cta_clicked' ? 'Nav "Start a Project"' : name}</span>
                  <span style={{ fontSize: 11, color: 'var(--desk-muted)' }}>{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media(max-width:900px){
          div[style*="padding: 40px 48px"] { padding: 24px 16px !important; }
          div[style*="repeat(5, 1fr)"] { grid-template-columns: 1fr 1fr !important; }
          div[style*="2fr 1fr"] { grid-template-columns: 1fr !important; }
          div[style*="1fr 1fr"][style*="gap: 16px"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
