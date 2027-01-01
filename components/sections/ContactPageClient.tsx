'use client'
import { useState, Suspense, useSyncExternalStore } from 'react'
import Image from '@/components/ui/Artwork'
import { useSearchParams } from 'next/navigation'
import { BookingEmbed } from '@/components/sections/BookingEmbed'
import './postcard.css'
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
  contactEmail: string
  location: string
  reference?: {
    title: string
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
  preferred_contact: '',
}

function ContactPageInner({ contactEmail, location, reference }: ContactProps) {
  const searchParams = useSearchParams()
  const call = searchParams.get('mode') === 'call'
  function switchMode(book: boolean) {
    const url = new URL(window.location.href)
    if (book) url.searchParams.set('mode', 'call')
    else url.searchParams.delete('mode')
    window.history.replaceState(null, '', url)
  }
  const category = reference?.category ?? searchParams.get('service')
  const [details, setDetails] = useState(false)
  const changeStep = (next: boolean) => {
    setError('')
    setDetails(next)
    requestAnimationFrame(() => document.getElementById('post-step')?.focus())
  }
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
    trackEvent('contact_form_started')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!details) {
      if (!form.message.trim())
        return setError('Tell me a little about your project.')
      changeStep(true)
      return
    }
    if (
      !form.message.trim() ||
      !form.name.trim() ||
      form.message.trim().length + replyNote.length > 5000
    ) {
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
          message: form.message.trim() + replyNote,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        setStatus('error')
        return
      }
      setStatus('success')
      trackEvent('contact_form_submitted')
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
            Tell me what you’re making. I’ll get back to you within 24 hours.
          </p>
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
              {!details && reference && showReference && (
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
              <div id="post-step" tabIndex={-1} className="post-step">
                <span>
                  {details
                    ? '02 / 02 · Your details'
                    : '01 / 02 · Your project'}
                </span>
                {details && (
                  <button
                    type="button"
                    disabled={status === 'sending'}
                    onClick={() => changeStep(false)}
                  >
                    ← Edit project
                  </button>
                )}
              </div>
              {!details ? (
                <div key="project" className="post-fields">
                  {' '}
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="project-type">
                        What do you need?
                      </label>
                      <select
                        id="project-type"
                        className="form-input"
                        value={form.project_type}
                        required
                        onFocus={trackFormStart}
                        onChange={(e) =>
                          setForm({ ...form, project_type: e.target.value })
                        }
                      >
                        <option value="">Choose a project type</option>
                        <option>Brand identity</option>
                        <option>Event design</option>
                        <option>Print or packaging</option>
                        <option>Website or digital</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="budget-range">
                        Approximate budget
                      </label>
                      <select
                        id="budget-range"
                        className="form-input"
                        value={form.budget_range}
                        required
                        onChange={(e) => {
                          setForm({ ...form, budget_range: e.target.value })
                          if (e.target.value)
                            trackEvent('budget_selected', '/contact')
                        }}
                      >
                        <option value="">Choose a range</option>
                        <option>Under ₦100,000</option>
                        <option>₦100,000–₦250,000</option>
                        <option>₦250,000–₦500,000</option>
                        <option>₦500,000+</option>
                        <option>Not sure yet</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="project-timeline">
                      When do you need it?
                    </label>
                    <select
                      id="project-timeline"
                      className="form-input"
                      value={form.timeline}
                      required
                      onChange={(e) =>
                        setForm({ ...form, timeline: e.target.value })
                      }
                    >
                      <option value="">Choose a timeline</option>
                      <option>Within 2 weeks</option>
                      <option>Within 1 month</option>
                      <option>1–3 months</option>
                      <option>Flexible</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-subject">
                      Subject (optional)
                    </label>
                    <input
                      id="contact-subject"
                      className="form-input"
                      placeholder="A short project title"
                      value={form.subject}
                      maxLength={150}
                      onChange={(e) =>
                        setForm({ ...form, subject: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-message">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      className="form-input form-textarea"
                      rows={3}
                      placeholder="What’s the idea, and who’s it for?"
                      maxLength={5000 - replyNote.length}
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              ) : (
                <div key="details" className="post-fields">
                  {' '}
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-name">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        className="form-input"
                        placeholder="Your name"
                        value={form.name}
                        maxLength={100}
                        autoComplete="name"
                        onFocus={trackFormStart}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-email">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        className="form-input"
                        type="email"
                        placeholder="your@email.com"
                        value={form.email}
                        maxLength={150}
                        autoComplete="email"
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="preferred-contact">
                      Preferred reply
                    </label>
                    <select
                      id="preferred-contact"
                      className="form-input"
                      value={form.preferred_contact}
                      required
                      onChange={(e) => {
                        setForm({ ...form, preferred_contact: e.target.value })
                        if (e.target.value)
                          trackEvent('contact_method_selected', '/contact')
                      }}
                    >
                      <option value="">Choose a method</option>
                      <option>Email</option>
                      <option>WhatsApp</option>
                      <option>Phone call</option>
                    </select>
                  </div>
                  {needsPhone && (
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-number">
                        {form.preferred_contact === 'WhatsApp'
                          ? 'WhatsApp'
                          : 'Phone'}{' '}
                        number
                      </label>
                      <input
                        id="contact-number"
                        className="form-input"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        maxLength={35}
                        pattern=".*[0-9].*"
                        placeholder="Include your country code"
                      />
                    </div>
                  )}
                </div>
              )}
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
                {!details
                  ? 'Continue →'
                  : status === 'sending'
                    ? 'Sending...'
                    : 'Send message ↗'}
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
