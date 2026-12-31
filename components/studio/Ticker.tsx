'use client'
import { useState } from 'react'
export function Ticker() {
  const [paused, setPaused] = useState(false)
  return (
    <div className="np-strip">
      <div style={{ animationPlayState: paused ? 'paused' : 'running' }}>
        {[0, 1].map((i) => (
          <span key={i} aria-hidden={!!i}>
            {['Brand identity', 'Events design', 'Print collateral'].map(
              (name) => (
                <span key={name}>
                  {name}
                  <svg viewBox="0 0 16 16" aria-hidden>
                    <path
                      fill="currentColor"
                      d="M6 0h4v4h2v2h4v4h-4v2h-2v4H6v-4H4v-2H0V6h4V4h2Z"
                    />
                  </svg>
                </span>
              ),
            )}
          </span>
        ))}
      </div>
      <button
        aria-label={paused ? 'Resume ticker' : 'Pause ticker'}
        onClick={() => setPaused(!paused)}
      >
        {paused ? '▶' : 'Ⅱ'}
      </button>
    </div>
  )
}
