import { readFile } from 'node:fs/promises'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { createPublicClient } from '@/lib/supabase/static'
import { shareTitles } from '@/lib/seo'

async function picture(src: string) {
  const base =
    process.env.NEXT_PUBLIC_SUPABASE_URL +
    '/storage/v1/object/public/nicopixel/'
  if (
    !src.startsWith(base) ||
    !/^([\w-]+\/)+[\w.-]+\.(png|webp|jpe?g)$/i.test(src.slice(base.length))
  )
    return
  try {
    const response = await fetch(src, {
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    })
    if (
      !response.ok ||
      Number(response.headers.get('content-length')) > 18000000
    )
      return
    const bytes = await sharp(Buffer.from(await response.arrayBuffer()))
      .rotate()
      .resize(600, 630, { fit: 'contain', background: '#25141e' })
      .jpeg()
      .toBuffer()
    return 'data:image/jpeg;base64,' + bytes.toString('base64')
  } catch {
    return
  }
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params
  const [section, slug] = path
  let title = shareTitles.get(section)
  let image
  if (path.length > 2 || !title) return new Response(null, { status: 404 })
  if (slug) {
    if (!['work', 'blog'].includes(section) || slug.length > 160)
      return new Response(null, { status: 404 })
    const { data } = await createPublicClient()
      .from(section === 'work' ? 'projects' : 'blog_posts')
      .select('title,cover_image')
      .eq('published', true)
      .eq('slug', slug)
      .maybeSingle()
    if (!data) return new Response(null, { status: 404 })
    title = data.title as string
    image = await picture(data.cover_image || '')
  }
  const logo = image
    ? ''
    : 'data:image/png;base64,' +
      (
        await sharp(
          await readFile(process.cwd() + '/public/brand/logo-black.svg'),
        )
          .resize(340)
          .png()
          .toBuffer()
      ).toString('base64')
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: '#1c0e19',
        color: '#ffb196',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 52,
          width: 600,
        }}
      >
        <span style={{ fontSize: 30, letterSpacing: 4 }}>NICOPIXEL</span>
        <span
          style={{
            fontWeight: 700,
            fontSize: title.length > 40 ? 43 : title.length > 21 ? 57 : 76,
            lineHeight: 1.04,
            letterSpacing: -2,
            color: '#fff0e2',
          }}
        >
          {title.length > 85 ? title.slice(0, 82) + '…' : title}
        </span>
        <span style={{ fontSize: 23 }}>Brand · Events · Print / Lagos, NG</span>
      </div>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" width="600" height="630" />
      ) : (
        <div
          style={{
            display: 'flex',
            width: 600,
            height: 630,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: 'radial-gradient(circle, #ff5827, #1c0e19 70%)',
          }}
        >
          <div
            style={{
              display: 'flex',
              width: 464,
              height: 464,
              borderRadius: 232,
              backgroundImage: 'linear-gradient(#ffcf95,#ff5827)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ display: 'flex', transform: 'rotate(-12deg)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} width="340" height="272" alt="" />
            </div>
          </div>
        </div>
      )}
    </div>,
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
    },
  )
}
