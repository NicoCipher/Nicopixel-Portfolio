'use client'
import { useState } from 'react'
import Link from 'next/link'
import { PixelMark } from '@/components/ui/PixelMark'
import './(public)/identity.css'
import './(public)/extras.css'
export default function RootNotFound() {
  const [together, set] = useState(false)
  return (
    <main className="lost">
      <button
        aria-pressed={together}
        onClick={() => set(!together)}
        className={together ? 'assembled' : ''}
      >
        <PixelMark />
        {together ? 'Scatter again' : 'Put the pixels back together'}
      </button>
      <h1>404 · Page missing</h1>
      <Link href="/">Back to Nicopixel ↗</Link>
    </main>
  )
}
