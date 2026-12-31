'use client'

import { useEffect, useRef } from 'react'

/** Each new slide gets a full interval, including after manual navigation. */
export function useAutoAdvance(
  count: number,
  index: number,
  delay: number,
  setIndex: (index: number) => void,
) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || count < 2) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let timer: number | undefined
    function schedule() {
      window.clearTimeout(timer)
      if (!visible || document.hidden || motion.matches) return
      timer = window.setTimeout(() => {
        // Keep the current link stable while someone navigates by keyboard.
        if (element?.querySelector('a:focus-visible')) schedule()
        else setIndex((index + 1) % count)
      }, delay)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    }, { rootMargin: '-10% 0px' })
    observer.observe(element)
    document.addEventListener('visibilitychange', schedule)
    motion.addEventListener('change', schedule)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      motion.removeEventListener('change', schedule)
    }
  }, [count, index, delay, setIndex])

  return ref
}
