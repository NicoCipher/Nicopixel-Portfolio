import Image, { type ImageProps } from 'next/image'

const artwork: Record<
  string,
  { palette?: string[]; widths: number[]; width: number; height: number }
> = JSON.parse(process.env.NEXT_PUBLIC_ARTWORK || '{}')

export function paletteFor(src: string) {
  return artwork[src]?.palette || []
}
export function artworkSources(src: string) {
  const entry = artwork[src]
  if (!entry?.widths) return { src }
  const { widths, width, height } = entry
  const variant = (width: number) =>
    '/artwork/' + src.slice(src.lastIndexOf('/') + 1) + '-' + width + '.webp'
  return {
    width,
    height,
    src: variant(widths[widths.length - 1]),
    srcSet: widths.map((w) => variant(w) + ' ' + w + 'w').join(', '),
  }
}

export default function Artwork(props: ImageProps) {
  const {
    src,
    alt,
    fill,
    width,
    height,
    priority,
    sizes,
    style,
    loading,
    className,
  } = props
  // New publications between builds still use the Next.js image service.
  if (props.unoptimized || typeof src !== 'string' || !artwork[src]?.widths)
    return <Image {...props} alt={alt} />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...artworkSources(src)}
      alt={alt}
      onError={props.onError}
      sizes={sizes || (width ? width + 'px' : '100vw')}
      width={width ?? artwork[src].width}
      height={height ?? artwork[src].height}
      className={className}
      style={
        fill
          ? {
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              ...style,
            }
          : style
      }
      decoding="async"
      loading={priority ? 'eager' : loading || 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
    />
  )
}
