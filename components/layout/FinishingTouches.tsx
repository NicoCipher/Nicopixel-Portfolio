'use client'

import { useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import './finishing.css'
import { projectMotion, rememberArtwork } from './projectMotion'

const artwork =
  '.w-art, .edition-sheet a > div, .svc-sheet.sheet-0, .hang-frame, .proof'

export function FinishingTouches() {
  const path = usePathname()
  const previous = useRef(path)
  const curtain = useRef<HTMLDivElement>(null)
  const badge = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (previous.current === path) return
    const cleanup = projectMotion(previous.current, path)
    previous.current = path
    if (cleanup) return cleanup
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches)
      return
    const strips = Array.from(curtain.current!.children)
    const animations = strips.map((strip, i) =>
      strip.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }],
        {
          duration: 340,
          delay: i * 5 + (i % 3) * 18,
          easing: 'cubic-bezier(.35,0,.16,1)',
          fill: 'backwards',
        },
      ),
    )
    return () => animations.forEach((animation) => animation.cancel())
  }, [path])

  useLayoutEffect(() => {
    const label = badge.current!
    const fine = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    let active: Element | null = null
    function hide() {
      active = null
      label.hidden = true
    }
    function move(event: PointerEvent) {
      if (
        !fine.matches ||
        event.pointerType !== 'mouse' ||
        !(event.target instanceof Element)
      )
        return hide()
      const target = event.target.closest(artwork)
      if (!target) return hide()
      if (target !== active) {
        active = target
        label.textContent = target.matches('.hang-frame, .proof')
          ? 'Zoom +'
          : 'View ↗'
        label.hidden = false
      }
      const x = event.clientX + (event.clientX > innerWidth - 110 ? -96 : 18)
      const y = event.clientY + (event.clientY > innerHeight - 60 ? -44 : 16)
      label.style.transform = `translate3d(${x}px,${y}px,0)`
    }
    const controller = new AbortController()
    const options = { signal: controller.signal }
    document.addEventListener('click', rememberArtwork, {
      ...options,
      capture: true,
    })
    document.addEventListener('pointermove', move, options)
    document.addEventListener('pointerdown', hide, options)
    document.addEventListener('pointerleave', hide, options)
    document.addEventListener('keydown', hide, options)
    window.addEventListener('blur', hide, options)
    window.addEventListener('scroll', hide, { ...options, capture: true })
    return () => {
      controller.abort()
      hide()
    }
  }, [path])

  return (
    <>
      <div className="np-curtain" ref={curtain} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="np-badge" ref={badge} aria-hidden="true" hidden />
    </>
  )
}
