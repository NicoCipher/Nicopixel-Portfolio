'use client'
import { useState, Suspense, useSyncExternalStore } from 'react'
import Image from '@/components/ui/Artwork'
import { useSearchParams } from 'next/navigation'
import { BookingEmbed } from '@/components/sections/BookingEmbed'
import './postcard.css'
import { estimate, deliverables } from '@/lib/estimate'
import { trackEvent } from '@/lib/analytics'

const calendarQuery = '(min-width: 561px)'
function subscribeCalendar(notify: () => void) {
  const screen = window.matchMedia(calendarQuery)
  screen.addEventListener('change', notify)
  return () => screen.removeEventListener('change', notify)
}

function Calendar() {
  const fits = useSyncExternalStore(
    subscribeCalendar,
    () => window.matchMedia(calendarQuery).matches,
    () => false,
  )
  return fits ? <BookingEmbed /> : null
}

type ContactProps = {
  rates: Record<string, string>
  contactEmail: string
  location: string
  reference?: {
    title: string
    slug: string
    category: string
    cover_image: string | null
  } | null
}
const EMPTY_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
  project_type: '',
  budget_range: '',
  timeline: '',
  preferred_contact: 'Email',
}

function ContactPageInner({
  rates,
  contactEmail,
  location,
  reference,
}: ContactProps) {
  const searchParams = useSearchParams()
  const call = searchParams.get('mode') === 'call'
  function switchMode(book: boolean) {
    const url = new URL(window.location.href)
    if (book) url.searchParams.set('mode', 'call')
    else url.searchParams.delete('mode')
    window.history.replaceState(null, '', url)
  }
  const category = reference?.category ?? searchParams.get('service')
  const [chosen, choose] = useState<string[]>([])
  const price = estimate(chosen, rates)
  const selected = deliverables.filter(([key]) => chosen.includes(key))
  const type =
    category === 'brand'
      ? 'Brand identity'
      : category === 'events'
        ? 'Event design'
        : category === 'print'
          ? 'Print or packaging'
          : ''
  const subject = reference
    ? ('Project enquiry inspired by ' + reference.title).slice(0, 150)
    : ''
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    subject,
    project_type: type,
  })
  const [showReference, setShowReference] = useState(!!reference)
  const source =
    showReference && reference ? '/work/' + reference.slug : '/contact'
  const [status, setStatus] = useState<
    'idle' | 'sending' | 'success' | 'error'
  >('idle')
  const [error, setError] = useState('')
  const [hasStarted, setHasStarted] = useState(false)
  const [phone, setPhone] = useState('')
  const needsPhone =
    form.preferred_contact === 'WhatsApp' ||
    form.preferred_contact === 'Phone call'
  const replyNote = needsPhone
    ? '\n\n' + form.preferred_contact + ': ' + phone.trim()
    : ''
  const trackFormStart = () => {
    if (hasStarted) return
    setHasStarted(true)
    trackEvent('contact_form_started', source)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const brief = [
      selected.length
        ? 'Deliverables — ' + selected.map(([, label]) => label).join(', ')
        : '',
      price ? 'Indicative estimate — ' + price : '',
    ]
      .filter(Boolean)
      .join('\n')
    const message =
      [form.message.trim(), brief].filter(Boolean).join('\n\n') + replyNote
    if (!form.message.trim() || !form.name.trim() || message.length > 5000) {
      setError(
        'Add your name and a message that fits within the character limit.',
      )
      return
    }
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          message,
          project_type:
            form.project_type ||
            (new Set(selected.map((item) => item[2])).size > 1
              ? 'Other'
              : selected[0]?.[2] || ''),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        setStatus('error')
        return
      }
      setStatus('success')
      trackEvent('contact_form_submitted', source)
      setForm(EMPTY_FORM)
    } catch {
      setError('Network error. Please try again.')
      setStatus('error')
    }
  }

  return (
    <section className="post">
      <div className="post-inner">
        <header className="post-info">
          <small>
            <i />
            {location}
          </small>
          <h1>
            Let’s <br />
            talk<span>.</span>
          </h1>
          <p>
            A few words about your idea are enough. I’ll reply within 24 hours.
          </p>
          {rates.availability && (
            <p className="np-availability">{rates.availability}</p>
          )}
          <a href={'mailto:' + contactEmail}>{contactEmail} ↗</a>
        </header>
        <div className="post-paper">
          <div className="post-head">
            <div
              className="post-choice"
              role="group"
              aria-label="Contact method"
            >
              <button
                type="button"
                aria-pressed={!call}
                onClick={() => switchMode(false)}
              >
                Message
              </button>
              <button
                type="button"
                aria-pressed={call}
                onClick={() => switchMode(true)}
              >
                Book a call
              </button>
            </div>
            <div className="post-stamp" aria-hidden="true">
              <svg viewBox="0 0 86 98">
                <rect width="86" height="98" fill="#ff5827" />
                <circle cx="43" cy="39" r="31" fill="#ffce9f" />
                <path
                  fill="#ff5827"
                  d="M0 43H86V46H0ZM0 51H86V55H0ZM0 60H86V65H0Z"
                />
                <path
                  fill="#1c0e19"
                  d="M0 75V62H9V57H14V67H26V72H39V69H52V63H61V67H68V51H76V61H86V75Z"
                />
                <text
                  x="43"
                  y="91"
                  textAnchor="middle"
                  fill="#1c0e19"
                  fontFamily="NPMono,monospace"
                  fontSize="11"
                  letterSpacing="1"
                >
                  LAGOS NG
                </text>
              </svg>
            </div>
          </div>
          {call ? (
            <div className="post-book">
              <p>Free discovery call · 25 minutes</p>
              <div className="post-invite">
                Let’s talk through your idea, timeline and budget on Google
                Meet.
              </div>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://cal.com/nicopixel/25min"
              >
                Open calendar ↗
              </a>
              <Calendar />
            </div>
          ) : status === 'success' ? (
            <div className="post-sent" role="status">
              <h2>Message sent.</h2>
              <p>Thanks for getting in touch. I’ll reply within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} onFocus={trackFormStart}>
              {reference && showReference && (
                <div className="post-reference">
                  {reference.cover_image && (
                    <Image
                      src={reference.cover_image}
                      alt=""
                      width={68}
                      height={56}
                    />
                  )}
                  <div>
                    <small>Project reference</small>
                    {reference.title}
                  </div>
                  <button
                    type="button"
                    aria-label="Remove project reference"
                    onClick={() => {
                      setShowReference(false)
                      setForm((f) => ({
                        ...f,
                        subject: f.subject === subject ? '' : f.subject,
                        project_type:
                          f.project_type === type ? '' : f.project_type,
                      }))
                    }}
                  >
                    ×
                  </button>
                </div>
              )}
              {/* Honeypot — hidden from real users, bots tend to fill every field */}
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                tabIndex={-1}
                autoComplete="off"
                style={{
                  position: 'absolute',
                  left: '-9999px',
                  width: 1,
                  height: 1,
                  opacity: 0,
                }}
                aria-hidden="true"
              />
              <div className="form-row">
                <label className="form-group">
                  <span className="form-label">Name</span>
                  <input
                    className="form-input"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </label>
                <label className="form-group">
                  <span className="form-label">Email</span>
                  <input
                    className="form-input"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </label>
              </div>
              <label className="form-group">
                <span className="form-label">Message</span>
                <textarea
                  className="form-input"
                  required
                  rows={3}
                  maxLength={4600}
                  value={form.message}
                  placeholder={
                    form.project_type && form.project_type !== 'Other'
                      ? 'Tell me about your ' +
                        form.project_type.toLowerCase() +
                        ' project…'
                      : 'What would you like to make?'
                  }
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                />
              </label>
              <details
                className="np-brief"
                onToggle={(e) => {
                  if (e.currentTarget.open) trackEvent('brief_opened', source)
                }}
              >
                <summary>
                  {chosen.length
                    ? chosen.length + ' selected · ' + (price || 'Edit brief')
                    : 'Add project details'}{' '}
                  <small>{!chosen.length && 'Optional'}</small>
                </summary>
                <div className="post-fields">
                  <fieldset>
                    <legend className="form-label">What do you need?</legend>
                    {deliverables.map(([key, label]) => (
                      <button
                        type="button"
                        key={key}
                        aria-pressed={chosen.includes(key)}
                        onClick={() =>
                          choose((prev) =>
                            prev.includes(key)
                              ? prev.filter((item) => item !== key)
                              : [...prev, key],
                          )
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </fieldset>
                  {chosen.length > 0 && (
                    <output aria-live="polite">
                      {price ? (
                        <>
                          <strong>{price}</strong>Indicative design fee. I’ll
                          confirm scope and timing before quoting.
                        </>
                      ) : (
                        'I’ll send a tailored quote for these items.'
                      )}
                    </output>
                  )}
                  {(
                    [
                      [
                        'project_type',
                        'Project type',
                        [
                          'Brand identity',
                          'Event design',
                          'Print or packaging',
                          'Website or digital',
                          'Other',
                        ],
                      ],
                      [
                        'timeline',
                        'Timeline',
                        [
                          'Within 2 weeks',
                          'Within 1 month',
                          '1–3 months',
                          'Flexible',
                        ],
                      ],
                      [
                        'budget_range',
                        'Budget',
                        [
                          'Under ₦100,000',
                          '₦100,000–₦250,000',
                          '₦250,000–₦500,000',
                          '₦500,000+',
                          'Not sure yet',
                        ],
                      ],
                      [
                        'preferred_contact',
                        'Reply by',
                        ['Email', 'WhatsApp', 'Phone call'],
                      ],
                    ] as const
                  ).map(([key, label, options]) => (
                    <label className="form-group" key={key}>
                      <span className="form-label">{label}</span>
                      <select
                        className="form-input"
                        value={form[key]}
                        onChange={(e) =>
                          setForm({ ...form, [key]: e.target.value })
                        }
                      >
                        {key !== 'preferred_contact' && (
                          <option value="">Decide later</option>
                        )}
                        {options.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                  {needsPhone && (
                    <label className="form-group">
                      <span className="form-label">Phone number</span>
                      <input
                        type="tel"
                        className="form-input"
                        autoComplete="tel"
                        placeholder="Include country code"
                        value={phone}
                        required
                        maxLength={35}
                        pattern=".*[0-9].*"
                        onInvalid={(e) => {
                          const details = e.currentTarget.closest('details')
                          if (details) details.open = true
                        }}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </label>
                  )}
                </div>
              </details>
              {error && (
                <p
                  role="alert"
                  style={{ fontSize: 13, color: 'var(--accent-text)' }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="form-submit"
              >
                {status === 'sending' ? 'Sending…' : 'Send message ↗'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
export function ContactPageClient(props: ContactProps) {
  return (
    <Suspense
      fallback={
        <div className="post" role="status">
          Loading contact form…
        </div>
      }
    >
      <ContactPageInner {...props} />
    </Suspense>
  )
}
