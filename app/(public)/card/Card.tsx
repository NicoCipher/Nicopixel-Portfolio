'use client'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import Link from 'next/link'
import { SITE_URL } from '@/lib/seo'
import { trackEvent } from '@/lib/analytics'
const url = SITE_URL + '/card'
export function Card({
  email,
  location,
  availability,
}: {
  email: string
  location: string
  availability?: string
}) {
  const [feedback, say] = useState('')
  const safe = email.replace(/[\r\n]/g, '')
  const vcf = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'FN:Taiwo Olumide',
    'N:Olumide;Taiwo;;;',
    'ORG:Nicopixel',
    'TITLE:Graphic Designer',
    'EMAIL;TYPE=INTERNET:' + safe,
    'URL:' + SITE_URL,
    'END:VCARD',
    '',
  ].join('\r\n')
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({ title: 'Taiwo Olumide · Nicopixel', url })
      else {
        await navigator.clipboard.writeText(url)
        say('Card link copied')
      }
      trackEvent('card_shared')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') say(url)
    }
  }
  return (
    <section className="visit-card">
      <div className="pass">
        <div className="pass-top">
          <i className="np-nav-symbol" />
          <span>
            NICOPIXEL
            <br />
            {location}
          </span>
        </div>
        <div className="pass-main">
          <div>
            <h1>
              Taiwo
              <br />
              Olumide
            </h1>
            <p>Graphic designer</p>
            <p>Brand · Events · Print</p>
          </div>
          <QRCodeSVG
            value={url}
            title="Scan to open my contact card"
            size={142}
            fgColor="#1c0e19"
            bgColor="#fff4e4"
            marginSize={4}
            level="M"
          />
        </div>
        <div className="pass-foot">
          <a href={'mailto:' + email}>{email} ↗</a>
          <Link href="/work">View work ↗</Link>
        </div>
      </div>
      <div className="pass-actions">
        <a
          download="Taiwo-Olumide-Nicopixel.vcf"
          onClick={() => trackEvent('contact_saved')}
          href={'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcf)}
        >
          Save contact ↓
        </a>
        <button onClick={share}>Share card ↗</button>
      </div>
      <p role="status">{feedback || availability}</p>
    </section>
  )
}
