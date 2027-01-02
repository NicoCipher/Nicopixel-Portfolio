import { artworkSources } from '@/components/ui/Artwork'

export function ProjectGallery({
  images,
  title,
  children,
}: {
  images: string[]
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="proofs">
      {children}
      {images.map((src, index) => (
        <figure key={src} className="proof" id={'plate-' + index}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            {...artworkSources(src)}
            sizes="(max-width: 760px) 94vw, 70vw"
            alt={title + ' · ' + (index + 1)}
            loading={index === 0 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : 'auto'}
          />
        </figure>
      ))}
    </div>
  )
}
