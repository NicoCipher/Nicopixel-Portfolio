import './afterglow.css'

type Stop = {
  x: number
  y: number
  width: number
  height: number
  power: number
  spark: number
}
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ease = (n: number) => n * n * (3 - 2 * n)
const mix = (a: number, b: number, p: number) => a + (b - a) * p

// A single light in document coordinates. Each section clips its own slice
// so that the same flare passes under the artwork, even across the footer.
export function mountAfterglow(studio: HTMLElement) {
  const page = studio.closest('.public-site')
  if (!page) return
  const find = (selector: string) =>
    page.querySelector<HTMLElement | SVGElement>(selector)
  const star = find('.w-star')
  const sun = find('.finale-art')
  if (!star || !sun) return
  const sections = Array.from(
    page.querySelectorAll<HTMLElement>(
      '#work,.np-experience,.np-practice,.np-why,.np-voices,.finale-sky',
    ),
  )
  const slices = sections.map((section) => {
    const window = document.createElement('span')
    window.className = 'np-light-window'
    window.setAttribute('aria-hidden', 'true')
    const light = document.createElement('span')
    light.className = 'np-light'
    window.append(light)
    section.prepend(window)
    section.setAttribute('data-afterglow', '')
    return { section, window, light, top: 0, bottom: 0, left: 0 }
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  let stops: Stop[] = []
  let frame = 0
  let radius = 0
  let finish = 0
  let focus = 0

  function measure() {
    stops = []
    const width = document.documentElement.clientWidth
    const mobile = width <= 760
    radius = Math.min(760, Math.max(320, width * 0.5))
    const edge = Math.min(width * 0.026, 38)
    const point = (node: Element, fx = 0.5, fy = 0.5) => {
      const rect = node.getBoundingClientRect()
      return {
        x: rect.left + rect.width * fx,
        y: rect.top + scrollY + rect.height * fy,
      }
    }
    const add = (
      pos: { x: number; y: number },
      w: number,
      h: number,
      power: number,
      spark = 0,
    ) => {
      stops.push({ ...pos, width: w, height: h, power, spark })
    }
    for (const slice of slices) {
      const rect = slice.section.getBoundingClientRect()
      slice.top = rect.top + scrollY
      slice.bottom = slice.top + rect.height
      slice.left = rect.left
      slice.window.style.setProperty('--radius', radius + 'px')
    }
    const first = point(star!)
    // Match the end of the hero's logo-to-star animation.
    focus = Math.max(
      96,
      first.y -
        Math.min(
          studio.querySelector('header')!.offsetHeight * (mobile ? 0.72 : 0.62),
          first.y - 96,
        ),
    )
    add(first, 0.65, 0.5, 0.92)
    const strip = find('.w-strip')
    if (strip) {
      add({ ...point(strip, 0, 0.05), x: edge }, 0.72, 0.52, 0.86, 0.8)
      add({ ...point(strip, 0, 0.85), x: edge }, 0.56, 0.85, 0.98, 1)
    }
    const portrait = find('.np-print')
    if (portrait) add(point(portrait, 0.5, 0.07), 1.25, 0.28, 1)
    const stats = find('.np-experience dl')
    if (stats) add(point(stats, 0.85, 1.12), 1.36, 0.16, 0.92)
    const services = find('.np-practice')
    if (services) {
      add(
        { ...point(services, 1, 0.08), x: width - edge },
        0.82,
        0.32,
        0.95,
        0.8,
      )
      const rows = services.querySelectorAll('.np-discipline')
      rows.forEach((row) => {
        const arrow = row.querySelector('.np-offer>span')
        if (arrow) add(point(arrow), 0.72, 0.64, 0.76, 0.15)
        add({ ...point(row, 1, 0.99), x: width - edge }, 0.38, 0.92, 0.9, 1)
      })
    }
    const why = find('.np-why')
    if (why) add(point(why, mobile ? 0.88 : 0.51, 0.1), 0.74, 0.6, 0.85)
    const seal = find('.sun-print')
    if (seal) add(point(seal), 0.73, 0.73, 1)
    if (why && mobile) {
      const list = why.querySelector('ol')
      if (list) add({ ...point(list, 0, 0.12), x: edge }, 0.47, 0.72, 0.9, 0.7)
      add({ ...point(why, 0, 0.9), x: edge }, 0.35, 1, 0.75, 0.5)
    }
    const quote = find('.voice-body svg')
    if (quote) add(point(quote), 0.68, 0.52, 0.86)
    const footer = find('.finale-sky')!
    add(point(footer, 0.16, 0), 0.95, 0.33, 0.67, 0.4)
    const end = point(sun!, 0.5, 0.48)
    add(end, 1.25, 0.84, 1)
    stops.sort((a, b) => a.y - b.y)
    finish = Math.min(
      end.y - innerHeight * 0.48,
      document.documentElement.scrollHeight - innerHeight,
    )
    requestDraw()
  }

  function draw() {
    frame = 0
    const start = stops[0],
      end = stops[stops.length - 1]
    const begin = start.y - focus
    const progress = clamp((scrollY - begin) / Math.max(1, finish - begin))
    const y = mix(start.y, end.y, progress)
    const i = stops.findIndex((s) => s.y >= y)
    const b = stops[i < 0 ? stops.length - 1 : i]
    const a = stops[Math.max(0, i - 1)]
    const t = ease(clamp((y - a.y) / Math.max(1, b.y - a.y)))
    const fade = ease(clamp(1 + (scrollY - begin) / 150))
    for (const slice of slices) {
      const { light, top, bottom, left } = slice
      const visible = bottom > scrollY && top < scrollY + innerHeight
      if (!visible) continue
      const still = reduced.matches
      const pos = still
        ? stops.find((s) => s.y >= top && s.y < bottom) || a
        : null
      const x = pos?.x ?? mix(a.x, b.x, t)
      const localY = (pos?.y ?? y) - top
      const sx = pos?.width ?? mix(a.width, b.width, t)
      const sy = pos?.height ?? mix(a.height, b.height, t)
      light.style.transform =
        'translate3d(' +
        (x - left - radius) +
        'px,' +
        (localY - radius) +
        'px,0)'
      light.style.setProperty('--spread', 'scale(' + sx + ',' + sy + ')')
      light.style.opacity = still
        ? '0.45'
        : String(fade * mix(a.power, b.power, t))
      light.style.setProperty(
        '--spark',
        String(still ? 0 : mix(a.spark, b.spark, t)),
      )
    }
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(measure)
  observer.observe(studio)
  sections.forEach((section) => observer.observe(section))
  window.addEventListener('resize', measure, { signal })
  window.addEventListener('scroll', requestDraw, { signal, passive: true })
  reduced.addEventListener('change', requestDraw, { signal })
  measure()
  return () => {
    controller.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    for (const slice of slices) {
      slice.window.remove()
      slice.section.removeAttribute('data-afterglow')
    }
  }
}
