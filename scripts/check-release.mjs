// Start the production server first. This check only reads public pages.
import assert from 'node:assert/strict'
const base = new URL(process.argv[2] || 'http://127.0.0.1:3000')
const pages = new Set([
  '/',
  '/work',
  '/blog',
  '/services',
  '/case-studies',
  '/about',
  '/contact',
  '/card',
  '/admin/login',
])
const assets = new Set()
for (const path of pages) {
  const res = await fetch(new URL(path, base), { redirect: 'manual' })
  assert.equal(res.status, 200, path)
  const html = (await res.text()).replace(
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    '',
  )
  assert.match(html, /<h1\b/, path)
  assert.doesNotMatch(html, /\/proofs\/|desk-preview|Play reel/i, path)
  if (path === '/') {
    assert.match(html, /class="np-strip"/)
    assert.doesNotMatch(html, /Pause ticker|Pause testimonials|voice-progress/)
  }
  if (path.startsWith('/work/')) {
    assert.doesNotMatch(html, /project-lab|pg-overlay|Toggle fullscreen|Scale study|Reveal left artwork|<button[^>]*class="proof"/, path)
    if (path === '/work/showskillz' || path === '/work/enitan-footwears') {
      assert.match(html, /class="project-palette"/, path)
      assert.match(html, /aria-label="Copy #[a-f0-9]{6}"/i, path)
      assert.doesNotMatch(html, /class="edition-wash"/, path)
    }
  }
  if (path === '/contact') {
    assert.match(html, /Add project details/)
    assert.equal((html.match(/\srequired(?:=| |>)/g) || []).length, 3)
  }
  if (path === '/card')
    assert.match(html, /download="Taiwo-Olumide-Nicopixel.vcf"/)
  if (path === '/work') assert.match(html, /Filter projects/)
  for (const [, href] of html.matchAll(
    /href="(\/(?:work|blog)\/[a-z0-9-]+)"/gi,
  ))
    pages.add(href)
  for (const [, src] of html.matchAll(/src="(\/brand\/[^"]+)"/g))
    assets.add(src)
  console.log('OK', path)
}
for (const prefix of ['/work/', '/blog/'])
  assert.ok(
    [...pages].some((p) => p.startsWith(prefix)),
    'No published links under ' + prefix,
  )
for (const src of assets)
  assert.equal(
    (await fetch(new URL(src, base), { method: 'HEAD' })).status,
    200,
    src,
  )
const admin = await fetch(new URL('/admin/dashboard', base), {
  redirect: 'manual',
})
assert.ok([307, 302, 303].includes(admin.status))
assert.equal(
  new URL(admin.headers.get('location'), base).pathname,
  '/admin/login',
)
console.log(
  pages.size,
  'pages,',
  assets.size,
  'brand assets and admin redirect passed',
)
