import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'
import sharp from 'sharp'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')
const origin = process.env.NEXT_PUBLIC_SUPABASE_URL
const base = origin + '/storage/v1/object/public/nicopixel/projects/'
const output = 'public/artwork'
const manifest = {}
await mkdir(output, { recursive: true })

// Published uploads use unique filenames. Ignore any other host or file type.
async function prepare(url) {
  const file = url.split('/').pop()
  if (!/^[\w-]+\.(png|jpe?g|webp)$/i.test(file)) return
  const local = process.env.ARTWORK_SOURCE_DIR
  let buffer
  if (local && existsSync(local + '/' + file)) {
    buffer = await readFile(local + '/' + file)
  } else {
    const response = await fetch(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(45000),
    })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    buffer = Buffer.from(await response.arrayBuffer())
  }
  const image = sharp(buffer).rotate()
  const meta = await image.metadata()
  if (meta.pages > 1) return
  const width = Math.min(meta.autoOrient.width, 1920)
  const widths = [160, 480, 828, 1200, width].filter((w) => w <= width)
  for (const w of new Set(widths)) {
    await image
      .clone()
      .resize({ width: w })
      .webp({ quality: w < 828 ? 80 : 87 })
      .toFile(output + '/' + file + '-' + w + '.webp')
  }
  const samples = await image
    .clone()
    .resize(56, 56, { fit: 'inside' })
    .removeAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer()
  const bins = new Map()
  for (let i = 0; i < samples.length; i += 3) {
    const rgb = [samples[i], samples[i + 1], samples[i + 2]]
    const key = rgb.map((v) => v >> 5).join()
    const bin = bins.get(key) || { count: 0, rgb }
    bin.count++
    bins.set(key, bin)
  }
  const tones = []
  for (const { rgb } of [...bins.values()].sort((a, b) => b.count - a.count)) {
    if (
      tones.every(
        (other) => Math.hypot(...rgb.map((v, i) => v - other[i])) > 60,
      )
    )
      tones.push(rgb)
    if (tones.length === 5) break
  }
  manifest[url] = {
    palette: tones.map((rgb) => '#' + Buffer.from(rgb).toString('hex')),
    widths: [...new Set(widths)],
    width: meta.autoOrient.width,
    height: meta.autoOrient.height,
  }
}

// Keep the existing remote image path available if storage is unavailable.
try {
  const client = createClient(origin, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  const { data, error } = await client
    .from('projects')
    .select('cover_image,images')
    .eq('published', true)
    .abortSignal(AbortSignal.timeout(15000))
  if (error) throw error
  const queue = [
    ...new Set(data.flatMap((p) => [p.cover_image, ...(p.images || [])])),
  ].filter((url) => url?.startsWith(base))
  const { data: portrait } = await client
    .from('about_content')
    .select('profile_image')
    .maybeSingle()
    .abortSignal(AbortSignal.timeout(10000))
  if (
    portrait?.profile_image?.startsWith(
      origin + '/storage/v1/object/public/nicopixel/about/',
    )
  )
    queue.push(portrait.profile_image)
  const total = queue.length
  async function worker() {
    while (queue.length) {
      const url = queue.pop()
      try {
        await prepare(url)
      } catch (err) {
        console.warn(
          'Using remote artwork:',
          url.slice(base.length),
          err.message,
        )
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  console.log(
    'Prepared WebP artwork:',
    Object.keys(manifest).length,
    'of',
    total,
  )
} catch (err) {
  console.warn('Using remote artwork:', err.message)
}
await writeFile('.artwork.json', JSON.stringify(manifest))
