// Keep only in-memory geometry for the last visit to the gallery or home.
type Visit = {
  search: string
  path: string
  project: string
  src: string
  box: DOMRect
  top: number
  proof?: DOMRect
}
let visit: Visit | undefined
export function rememberArtwork(event: MouseEvent) {
  if (
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  )
    return
  const link = event.target.closest<HTMLAnchorElement>('a')
  if (
    !link?.pathname.startsWith('/work/') ||
    !['/', '/work'].includes(location.pathname)
  )
    return
  const piece = link.closest('.hang-piece,.w-piece')
  const img = piece?.querySelector<HTMLImageElement>('img')
  if (!img?.currentSrc) return
  visit = {
    search: location.search,
    path: location.pathname,
    project: link.pathname,
    src: img.currentSrc,
    box: img.getBoundingClientRect(),
    top: scrollY,
  }
}

function reveal(src: string, from: DOMRect, to: DOMRect) {
  if (
    !from.width ||
    !to.width ||
    from.bottom < 0 ||
    from.top > innerHeight ||
    to.bottom < 0 ||
    to.top > innerHeight
  )
    return
  const layer = document.createElement('div')
  layer.className = 'np-flight'
  layer.setAttribute('aria-hidden', 'true')
  const image = new Image()
  image.src = src
  image.alt = ''
  layer.append(image)
  for (let i = 0; i < 5; i++) layer.append(document.createElement('i'))
  document.body.append(layer)
  const rect = (box: DOMRect) => ({
    left: box.left + 'px',
    top: box.top + 'px',
    width: box.width + 'px',
    height: box.height + 'px',
  })
  const player = layer.animate(
    [
      { ...rect(from), opacity: 1 },
      { ...rect(to), opacity: 1, offset: 0.78 },
      { ...rect(to), opacity: 0 },
    ],
    { duration: 470, easing: 'cubic-bezier(.2,.72,.22,1)', fill: 'both' },
  )
  player.onfinish = () => layer.remove()
  return () => layer.remove()
}

export function projectMotion(before: string, path: string) {
  const saved = visit
  if (!saved) return
  const entering = before === saved.path && path === saved.project
  const returning =
    before.startsWith('/work/') &&
    path === saved.path &&
    saved.search === location.search
  if (!entering && !returning) {
    if (!path.startsWith('/work/')) visit = undefined
    return
  }
  const animate = matchMedia('(prefers-reduced-motion: no-preference)').matches
  let cancel: (() => void) | undefined
  const run = () => {
    if (returning) {
      if (!document.querySelector('.hang-piece,.w-piece')) return false
      window.scrollTo({ top: saved.top, behavior: 'instant' })
      if (animate && saved.proof && before === saved.project)
        cancel = reveal(saved.src, saved.proof, saved.box)
      visit = undefined
      return true
    }
    const img = document.querySelector<HTMLImageElement>('.proof img')
    if (!img) return false
    saved.proof = img.getBoundingClientRect()
    if (animate) cancel = reveal(saved.src, saved.box, saved.proof)
    return true
  }
  const observer = new MutationObserver(() => {
    if (run()) observer.disconnect()
  })
  const frame = requestAnimationFrame(() => {
    if (!run())
      observer.observe(document.body, { childList: true, subtree: true })
  })
  const timeout = setTimeout(() => observer.disconnect(), 1500)
  return () => {
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    observer.disconnect()
    cancel?.()
  }
}
