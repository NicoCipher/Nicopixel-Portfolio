export function mountStudio(root) {
  const controller = new AbortController()
  const { signal } = controller

  // Original Nicopixel vector contours in centred, 500-unit stage coordinates.
  const shapes = [
    [
      [-137.73, -80.45],
      [-137.73, -53.64],
      [-122.73, -53.64],
      [-107.73, -53.64],
      [-107.73, -26.82],
      [-107.73, 0.0],
      [-86.82, 0.0],
      [-65.91, 0.0],
      [-65.91, 26.91],
      [-65.91, 53.86],
      [-48.18, 53.77],
      [-30.45, 53.64],
      [-30.45, 80.45],
      [-30.45, 107.27],
      [-3.41, 107.27],
      [23.64, 107.27],
      [23.64, 80.45],
      [23.64, 53.64],
      [50.45, 53.64],
      [77.27, 53.64],
      [77.27, 46.82],
      [77.27, 40.0],
      [98.64, 40.0],
      [120.0, 40.0],
      [120.0, 27.95],
      [120.0, 15.91],
      [128.86, 15.91],
      [137.73, 15.91],
      [137.73, -27.73],
      [137.73, -71.36],
      [128.86, -71.36],
      [120.0, -71.36],
      [120.0, -82.5],
      [120.0, -93.64],
      [98.64, -93.64],
      [77.27, -93.64],
      [77.27, -100.45],
      [77.27, -107.27],
      [50.23, -107.27],
      [23.18, -107.27],
      [23.18, -94.55],
      [23.18, -81.82],
      [-3.64, -81.82],
      [-30.45, -81.82],
      [-30.45, -54.77],
      [-30.45, -27.73],
      [-3.41, -27.73],
      [23.64, -27.73],
      [23.64, -40.68],
      [23.64, -53.64],
      [58.18, -53.64],
      [92.73, -53.64],
      [92.73, -26.82],
      [92.73, 0.0],
      [57.95, 0.0],
      [23.18, 0.0],
      [23.18, 26.82],
      [23.18, 53.64],
      [5.68, 53.64],
      [-11.82, 53.64],
      [-11.82, 26.82],
      [-11.82, 0.0],
      [-32.82, -0.09],
      [-53.86, -0.23],
      [-54.0, -26.95],
      [-54.09, -53.64],
      [-68.86, -53.64],
      [-83.64, -53.64],
      [-83.64, -80.45],
      [-83.64, -107.27],
      [-110.68, -107.27],
      [-137.73, -107.27],
      [-137.73, -80.45],
    ],
    [
      [-137.73, 59.32],
      [-137.73, 107.27],
      [-110.68, 107.27],
      [-83.64, 107.27],
      [-83.64, 59.32],
      [-83.64, 11.36],
      [-110.68, 11.36],
      [-137.73, 11.36],
      [-137.73, 59.32],
    ],
  ]
  const stage = root.querySelector('.stage'),
    header = root.querySelector('header'),
    canvas = root.querySelector('canvas'),
    ctx = canvas.getContext('2d'),
    hit = stage.querySelector('button'),
    reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const { sin, cos, PI } = Math,
    limit = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x))
  const blocks = []
  for (const points of shapes) {
    const rows = Array.from(new Set(points.map((p) => Math.round(p[1])))).sort(
      (a, b) => a - b,
    )
    for (let j = 0; j < rows.length - 1; j++) {
      const a = rows[j],
        b = rows[j + 1]
      if (b - a < 2) continue
      const mid = (a + b) / 2,
        xs = []
      points.forEach(([x, y], n) => {
        const [u, v] = points[(n + 1) % points.length]
        if (y < mid != v < mid) xs.push(x + ((u - x) * (mid - y)) / (v - y))
      })
      xs.sort((a, b) => a - b)
      for (let k = 0; k < xs.length; k += 2) {
        const nx = Math.ceil((xs[k + 1] - xs[k]) / 40),
          ny = Math.ceil((b - a) / 40),
          w = (xs[k + 1] - xs[k]) / nx,
          h = (b - a) / ny
        for (let x = 0; x < nx; x++)
          for (let y = 0; y < ny; y++)
            blocks.push([
              xs[k] + (x + 0.5) * w,
              a + (y + 0.5) * h,
              w,
              h,
              blocks.length * 2.39996,
            ])
      }
    }
  }
  const star = root.querySelector('.w-star'),
    edge = root.querySelector('.end small'),
    layer = root.querySelector('#transfer')
  if (!ctx)
    return () => {
      controller.abort()
    }
  const path = new Path2D(star.querySelector('path').getAttribute('d')),
    cells = []
  for (let j = 0; j < 11; j++)
    for (let i = 0; i < 11; i++)
      if (ctx.isPointInPath(path, i + 0.5, j + 0.5))
        cells.push([i - 5, j - 5, 1, 1])
  // Split the largest star cells until every fragment has its own destination.
  while (cells.length < blocks.length) {
    cells.sort((a, b) => b[2] * b[3] - a[2] * a[3])
    const [u, v, w, h] = cells.shift()
    if (w >= h) cells.push([u - w / 4, v, w / 2, h], [u + w / 4, v, w / 2, h])
    else cells.push([u, v - h / 4, w, h / 2], [u, v + h / 4, w, h / 2])
  }
  cells.sort(
    (a, b) => Math.hypot(...a.slice(0, 2)) - Math.hypot(...b.slice(0, 2)),
  )
  blocks.sort((a, b) => b[1] - a[1] + 24 * (sin(a[4]) - sin(b[4])))
  const smooth = (n) => limit(n) ** 2 * (3 - 2 * limit(n))
  let dx, dy, unit, scale, offset, ratio, travel
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    start = performance.now(),
    last = 0,
    burst = -1e4,
    visible = true,
    request = 0,
    hold = false,
    tilt = 0
  const paint = (pts, color, stroke = color, width = 0.6) => {
    ctx.beginPath()
    pts.forEach(([a, b]) => ctx.lineTo(a, b))
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
  const horizon = edge.parentElement
  let distance, base
  const twilight = header.querySelector('.twilight'),
    midnight = header.querySelector('.midnight'),
    workSky = root.querySelector('.nightwork')
  let lastPhase = -1
  // The bottom of the hero is the horizon. Keep its light locked to the gallery star.
  function sunset(p) {
    if (lastPhase !== p) {
      const duskDepth = smooth((p - 0.35) / 0.58)
      root.style.setProperty('--night', duskDepth * 100 + '%')
      twilight.style.opacity = smooth((p - 0.06) / 0.39)
      midnight.style.opacity = duskDepth
      workSky.style.opacity = smooth((p - 0.21) / 0.72)
      workSky.parentElement.style.setProperty('--grid', 0.15 - 0.065 * duskDepth)
      lastPhase = p
    }
    const sink = smooth((p - 0.15) / 0.68),
      dusk = smooth((p - 0.14) / 0.53)
    const west = dx * 0.59 * smooth((p - 0.38) / 0.45)
    const fade = smooth((p - 0.56) / 0.27)
    const width = scale * (400 * (1 - 0.21 * sink))
    const gleam = smooth((p - 0.27) / 0.24) * (1 - fade)
    header.style.setProperty('--day', 1 - 0.96 * dusk)
    stage.style.setProperty('--orbit', 1 - smooth((p - 0.08) / 0.5))
    stage.style.setProperty('--fall', sink * (distance + 169) * scale + 'px')
    stage.style.setProperty('--west', west * scale + 'px')
    horizon.style.setProperty('--land', base + west * scale + 'px')
    horizon.style.setProperty(
      '--glow',
      (0.58 * dusk + 0.26 * gleam) * (1 - 0.9 * smooth((p - 0.71) / 0.29)),
    )
    horizon.style.setProperty('--lit', gleam)
    horizon.style.setProperty('--beam', width * (1.66 * (1 - fade)) + 'px')
    if (p < 0.66 || p >= 1) return
    const launch = smooth((p - 0.82) / 0.18)
    const weight = smooth((p - 0.66) / 0.15) * (1 - smooth((p - 0.96) / 0.04))
    const pos = (u) => [
      west + (dx - west) * u + 36 * sin(Math.PI * u),
      distance + (dy - distance) * u,
    ]
    ctx.save()
    ctx.setTransform(
      ratio * scale,
      0,
      0,
      ratio * scale,
      ratio * offset,
      ratio * scale * 375,
    )
    ctx.globalAlpha = weight
    for (let j = 9; j > 0 && launch > 0; j--) {
      const [u, v] = pos(Math.max(0, launch - j * 0.026))
      ctx.fillStyle = 'rgba(255,128,42,' + (0.88 - j * 0.088) + ')'
      ctx.fillRect(u - 3, v - 3, 6, 6)
    }
    ctx.translate(...pos(launch))
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 65)
    halo.addColorStop(0, '#ffefad')
    halo.addColorStop(0.23, '#ff852894')
    halo.addColorStop(1, '#ff571000')
    ctx.fillStyle = halo
    ctx.fillRect(-65, -65, 130, 130)
    ctx.scale(1 + 3 * (1 - launch), 1)
    paint(
      [
        [0, -15],
        [2, -2],
        [16, 0],
        [2, 2],
        [0, 15],
        [-2, 2],
        [-16, 0],
        [-2, -2],
      ],
      '#fff9cf',
    )
    ctx.restore()
  }
  // Project each extruded tile, then interpolate into its assigned star cell.
  function draw(now) {
    const motion = !reduce.matches,
      t = motion ? (now - start) / 1000 : 0
    const scroll = motion ? limit(scrollY / travel) : 0
    const p = limit((scroll - 0.035) / 0.835),
      fire =
        smooth((scroll - 0.81) / 0.12) * (1 - smooth((scroll - 0.93) / 0.07))
    const spin = 0
    star.style.transform =
      'rotate(' +
      spin +
      'deg) scale(' +
      (1 + fire * 0.18 * smooth((p - 0.96) / 0.04)) +
      ')'
    star.style.opacity = motion ? smooth((p - 0.96) / 0.04) : 1
    star.style.setProperty('--heat', fire * 10 + 'px')

    edge.style.opacity =
      1 - smooth((p - 0.2) / 0.24) * (1 - smooth((p - 0.84) / 0.16))
    stage.style.setProperty('--zoom', 1 - 0.21 * smooth((p - 0.12) / 0.71))
    hit.disabled = p > 0.12
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    sunset(p)
    if (p >= 1) return
    x += (tx - x) * 0.09
    y += (ty - y) * 0.09
    tilt += ((hold ? 1 : 0) - tilt) * 0.12
    const wave = motion ? Math.pow(sin(PI * limit((now - burst) / 1530)), 2) : 0
    const amount = motion ? limit(wave + Math.pow(1 - limit(t / 1.16), 3)) : 0
    const zAngle =
      -0.18 + 0.105 * sin(t * 0.77) + x * 0.14 + scroll * 0.28 + wave * 0.42
    const yaw = -0.32 + sin(t * 0.62) * 0.16 + x * 0.4 + tilt * 0.4,
      pitch = 0.28 + 0.115 * cos(t * 0.81) - y * 0.32
    const [a, b, c, e, f, g] = [
      cos(yaw),
      sin(yaw),
      cos(pitch),
      sin(pitch),
      cos(zAngle),
      sin(zAngle),
    ]
    function rotate(u, v, w) {
      const l = u * a + w * b,
        m = -u * b + w * a,
        n = v * c - m * e
      return [l * f - n * g, l * g + n * f, v * e + m * c]
    }
    function project([u, v, w]) {
      const s = 910 / (910 - w)
      return [u * s, v * s]
    }
    ctx.setTransform(
      ratio * scale,
      0,
      0,
      ratio * scale,
      ratio * offset,
      ratio * scale * 375,
    )
    ctx.save()
    ctx.globalAlpha = 1 - smooth(p / 0.55)
    stage.style.setProperty('--turn', -scroll * 48 + 6 * x + 'deg')
    stage.style.setProperty(
      '--zoom',
      1 - 0.21 * smooth((p - 0.12) / 0.71) - wave * 0.08 * (1 - p),
    )
    const light = ctx.createRadialGradient(
      90 * x,
      90 * y,
      0,
      90 * x,
      90 * y,
      208,
    )
    light.addColorStop(0, '#fff0a58f')
    light.addColorStop(1, '#ffad4600')
    ctx.fillStyle = light
    ctx.fillRect(-320, -320, 640, 640)
    ctx.save()
    ctx.rotate(t * 0.035 - scroll * 0.7)
    ctx.strokeStyle = '#ffceb680'
    ctx.lineWidth = 0.85
    for (let i = 0; i < 160; i++) {
      const r = i % 8 ? 218 : 226,
        h = (i * PI) / 80
      ctx.beginPath()
      ctx.moveTo(215 * cos(h), 215 * sin(h))
      ctx.lineTo(r * cos(h), r * sin(h))
      ctx.stroke()
    }
    ctx.restore()
    ctx.restore()
    const side = ctx.createLinearGradient(-120, -130, 65, 110)
    side.addColorStop(0, '#fff3c3')
    side.addColorStop(0.45, '#ffa078')
    side.addColorStop(1, '#bb3420')
    const face = ctx.createLinearGradient(
      -90 + 105 * x,
      -140 + 65 * y,
      80 + 105 * x,
      125 + 65 * y,
    )
    face.addColorStop(0, '#742939')
    face.addColorStop(0.4, '#30111f')
    face.addColorStop(0.76, '#1a0b15')
    face.addColorStop(1, '#481521')
    const pieces = blocks
      .map(([u, v, w, h, i], index) => {
        const q = limit((p - (0.46 * index) / (blocks.length - 1)) / 0.54),
          k = smooth(q),
          arc = sin(PI * k)
        const [cx, cy, cw, ch] = cells[index]
        const dx1 = dx + cx * unit,
          dy1 = dy + cy * unit
        const angle = arc * (0.48 * sin(i) + 0.3)
        const ox = arc * (58 + sin(i) * 79 + 46 * cos(k * PI)),
          oy = arc * (42 * cos(i) + 18 * sin(2 * i))

        const px = u * (1 + amount * 0.55) + amount * 88 * cos(i),
          py = v * (1 + amount * 0.55) + amount * 88 * sin(i),
          pz = amount * 95 * sin(i * 13)
        const center = rotate(px, py, pz),
          ang = amount * 1.4 * sin(i * 2)
        const pts = []
        for (const dz of [-21, 21])
          for (const [sx, sy] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ]) {
            const du = (sx * (w + 0.16)) / 2,
              dv = (sy * (h + 0.16)) / 2
            const [sx0, sy0] = project(
              rotate(
                px + du * cos(ang) - dv * sin(ang),
                py + du * sin(ang) + dv * cos(ang),
                pz + dz,
              ),
            )
            const mx = (sx * cw * unit) / 2,
              my = (sy * ch * unit) / 2
            const shrink = 1 - 0.55 * arc
            pts.push([
              (sx0 * shrink + px * (1 - shrink)) * (1 - k) +
                k * (dx1 + mx * cos(angle) - my * sin(angle)) +
                ox,
              (sy0 * shrink + py * (1 - shrink)) * (1 - k) +
                k * (dy1 + mx * sin(angle) + my * cos(angle)) +
                oy,
            ])
          }
        return { pts, z: center[2] + k * 180, k, i }
      })
      .sort((l, r) => l.z - r.z)
    function sides({ pts: p }) {
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4,
          quad = [p[i], p[j], p[j + 4], p[i + 4]]
        if (
          (quad[1][0] - quad[0][0]) * (quad[2][1] - quad[0][1]) -
            (quad[1][1] - quad[0][1]) * (quad[2][0] - quad[0][0]) >
          0
        )
          paint(quad, i % 2 ? side : '#912c27')
      }
    }
    if (amount > 0.005 || p > 0) {
      ctx.globalAlpha = 1 - smooth((p - 0.96) / 0.04)
      pieces.forEach((o) => {
        const { k, i, pts } = o,
          front = pts.slice(4)
        if (k < 0.96) sides(o)
        if (k < 0.32) paint(front, face)
        if (k > 0) {
          const heat = sin(PI * k) ** 3 * (0.65 + 0.35 * cos(i))
          const color =
            'rgb(255,' +
            Math.round(88 + 131 * heat) +
            ',' +
            Math.round(39 + 127 * heat) +
            ')'
          ctx.save()
          ctx.globalAlpha *= smooth(k / 0.32)
          if (heat > 0.12) {
            ctx.shadowBlur = heat * 12 * ratio
            ctx.shadowColor = '#ff7e36'
          }
          paint(front, color, color, 0.6)
          ctx.restore()
        }
      })
      ctx.globalAlpha = 1
    } else {
      pieces.forEach(sides)
      shapes.forEach((poly) =>
        paint(
          poly.map(([u, v]) => project(rotate(u, v, 21))),
          face,
        ),
      )
    }
  }
  function animate(now) {
    request = 0
    if (!visible) return
    if (now - last > 15 || scrollY >= travel * 0.87 || reduce.matches) {
      draw(now)
      last = now
    }
    if (!reduce.matches && scrollY < travel * 0.87)
      request = requestAnimationFrame(animate)
  }
  function run() {
    if (!request && visible) request = requestAnimationFrame(animate)
  }
  function size() {
    const r = stage.getBoundingClientRect(),
      target = star.getBoundingClientRect()
    scale = r.width / 500
    const line = horizon.getBoundingClientRect()
    horizon.style.setProperty('--depth', line.height + 'px')
    distance = (line.top - r.top - r.height / 2) / scale
    base = r.left + r.width / 2 - line.left
    stage.style.setProperty(
      '--cut',
      r.bottom + r.height * 0.5 - line.top + 'px',
    )
    const bands = [
      0, 2, 2, 6, 6, 8, 8, 15, 15, 16.5, 16.5, 25, 25, 26, 26, 35, 35, 35.5,
      35.5,
    ]
      .map(
        (v, i) =>
          ([0, 1, 4, 5, 8, 9, 12, 13, 16, 17].includes(i)
            ? 'transparent '
            : '#000 ') +
          (line.top - r.top - v * scale) +
          'px',
      )
      .reverse()
    stage.querySelector('.sky').style.maskImage =
      'linear-gradient(#000,' + bands.join(',') + ')'

    dx = (target.left + target.width / 2 - r.left - r.width / 2) / scale
    dy = (target.top + target.height / 2 - r.top - r.height / 2) / scale
    unit = star.clientWidth / 11 / scale
    offset = scale * (375 + Math.max(0, -dx))
    // The transfer canvas is positioned inside the studio, not the document.
    const origin = root.getBoundingClientRect()
    const top = r.top - origin.top - 125 * scale,
      w = offset + 375 * scale,
      h = (375 + Math.max(375, dy + 125)) * scale
    ratio = Math.min(2, devicePixelRatio, 2200 / Math.max(w, h))
    layer.style.height = top + h + 'px'
    Object.assign(canvas.style, {
      left: r.left - origin.left + r.width / 2 - offset + 'px',
      top: top + 'px',
      width: w + 'px',
      height: h + 'px',
    })
    canvas.width = Math.ceil(w * ratio)
    canvas.height = Math.ceil(h * ratio)
    travel = Math.min(
      header.offsetHeight * (innerWidth <= 760 ? 0.72 : 0.62),
      target.top + scrollY - 96,
    )
    draw(performance.now())
  }
  const observer = new ResizeObserver(size)
  for (const item of [header, stage, star, root.querySelector('.w-head')])
    observer.observe(item)
  document.fonts.ready.then(() => {
    if (!signal.aborted) size()
  })
  window.addEventListener('resize', size, { signal })
  window.addEventListener(
    'scroll',
    () => {
      last = -100
      run()
    },
    { passive: true, signal },
  )
  const viewport = new IntersectionObserver(([r]) => {
    visible = r.isIntersecting
    if (!visible && scrollY >= travel) draw(performance.now())
    run()
  })
  viewport.observe(layer)
  header.onpointermove = (ev) => {
    if (ev.target.closest('nav')) return
    if (reduce.matches || ev.pointerType === 'touch') return
    const rect = stage.getBoundingClientRect()
    tx = limit(((ev.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
    ty = limit(((ev.clientY - rect.top) / rect.height) * 2 - 1, -1, 1)
    stage.style.setProperty('--x', tx * 27 + 'px')
    stage.style.setProperty('--y', ty * 27 + 'px')
    header.style.setProperty('--shine', (100 * ev.clientX) / innerWidth + '%')
  }
  header.onpointerleave = () => {
    tx = ty = 0
    hold = false
    stage.style.setProperty('--x', '0px')
    stage.style.setProperty('--y', '0px')
  }
  hit.onpointerdown = () => (hold = true)
  window.addEventListener('pointerup', () => (hold = false), { signal })
  hit.onpointercancel = () => (hold = false)
  hit.onclick = () => {
    if (performance.now() - burst > 1280) burst = performance.now()
  }
  function preference() {
    if (reduce.matches) {
      x = y = tx = ty = tilt = 0
    }
    const orbit = stage.querySelector('.orbit.front svg')
    if (reduce.matches) orbit.pauseAnimations()
    else orbit.unpauseAnimations()
    draw(performance.now())
    run()
  }
  reduce.addEventListener('change', preference, { signal })
  size()
  preference()
  stage.dataset.ready = 'true'

  return () => {
    controller.abort()
    delete stage.dataset.ready
    observer.disconnect()
    viewport.disconnect()
    cancelAnimationFrame(request)
    header.onpointermove =
      header.onpointerleave =
      hit.onpointerdown =
      hit.onpointercancel =
      hit.onclick =
        null
  }
}
