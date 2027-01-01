import Image from 'next/image'
import { useId } from 'react'

export type Post = {
  id: string
  slug: string
  title: string
  category: string | null
  excerpt: string | null
  cover_image: string | null
  published_at: string | null
}

export function Byline({ post }: { post: Post }) {
  return (
    <div className="ink-meta">
      <span>{post.category || 'Design'}</span>
      {post.published_at && (
        <time dateTime={post.published_at}>
          {new Date(post.published_at).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'Africa/Lagos',
          })}
        </time>
      )}
    </div>
  )
}

function Star({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + r / 10 + ')'}
      d="M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z"
    />
  )
}

export function Cover({
  post,
  priority = false,
}: {
  post: Post
  priority?: boolean
}) {
  const id = useId()
  const business =
    post.category === 'business' ||
    post.slug === 'logo-design-pricing-lagos-what-to-expect'
  const event =
    post.category === 'events' ||
    post.slug === 'designing-for-events-what-people-forget'
  const editorial = [
    'what-makes-a-strong-brand-identity-in-nigeria',
    'logo-design-pricing-lagos-what-to-expect',
    'designing-for-events-what-people-forget',
  ].includes(post.slug)
  return (
    <div className="ink-cover" aria-hidden="true">
      {post.cover_image && !editorial ? (
        <Image
          src={post.cover_image}
          fill
          alt=""
          priority={priority}
          sizes="(max-width:760px) 92vw, 48vw"
        />
      ) : (
        <svg viewBox="0 0 600 420" fill="#23111d">
          <defs>
            <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r=".8" />
            </pattern>
          </defs>
          <rect
            width="600"
            height="420"
            fill={business ? '#ff602d' : event ? '#f6b19b' : '#edcf92'}
          />
          <rect
            width="600"
            height="420"
            fill={'url(#' + id + ')'}
            opacity=".26"
          />
          {business ? (
            <g className="print-object" transform="rotate(-14 300 210)">
              {Array.from({ length: 7 }, (_, i) => (
                <rect
                  key={i}
                  x={80 - i * 2}
                  y={132 - i * 9}
                  width="460"
                  height="248"
                  fill={i === 6 ? '#ffdfad' : '#ff9357'}
                  stroke="#23111d"
                  strokeWidth="5"
                />
              ))}
              <rect
                x="81"
                y="91"
                width="434"
                height="222"
                fill="none"
                stroke="#23111d"
                strokeWidth="2"
              />
              {[145, 451].map((x) => (
                <g
                  key={x}
                  transform={'translate(' + x + ' 202)'}
                  fill="none"
                  stroke="#261321"
                >
                  {Array.from({ length: 28 }, (_, i) => (
                    <ellipse
                      key={i}
                      rx="29"
                      ry="67"
                      transform={'rotate(' + (i * 180) / 28 + ')'}
                    />
                  ))}
                </g>
              ))}
              <circle cx="298" cy="202" r="102" fill="#23111d" />
              <circle
                cx="298"
                cy="202"
                r="95"
                fill="none"
                stroke="#ffdfad"
                strokeWidth="2"
                strokeDasharray="2 4"
              />
              <path
                d="M259 263V143h15l48 116h15V140M233 186h130M233 218h130"
                fill="none"
                stroke="#ffdfad"
                strokeWidth="14"
              />
              {[103, 493].map((x) => (
                <g key={x}>
                  <Star x={x} y={113} r={18} />
                  <Star x={x} y={291} r={18} />
                </g>
              ))}
            </g>
          ) : event ? (
            <g className="print-object" transform="rotate(12 300 210)">
              <rect x="79" y="108" width="464" height="244" />
              <path
                fill="#ff5627"
                stroke="#23111d"
                strokeWidth="5"
                d="M66 86H530V178a30 30 0 0 0 0 60V330H66v-92a30 30 0 0 0 0-60Z"
              />
              <path
                stroke="#23111d"
                strokeDasharray="6 6"
                strokeWidth="3"
                d="M405 86v244"
              />
              {Array.from({ length: 18 }, (_, i) => (
                <rect
                  key={i}
                  x="423"
                  y={120 + i * 10}
                  width="55"
                  height={(i % 3) + 2}
                />
              ))}
              {Array.from({ length: 16 }, (_, i) => (
                <rect
                  key={i}
                  x="162"
                  y="199"
                  width="180"
                  height="18"
                  transform={'rotate(' + i * 11.25 + ' 252 208)'}
                />
              ))}
              <circle cx="252" cy="208" r="42" fill="#ffdfad" />
              <Star x={252} y={208} r={36} />
            </g>
          ) : (
            <g className="print-object">
              {Array.from({ length: 16 }, (_, i) => (
                <rect
                  key={i}
                  x="168"
                  y="78"
                  width="264"
                  height="264"
                  rx="44"
                  stroke="#23111d"
                  strokeWidth="4"
                  fill={i === 15 ? '#ff5927' : 'none'}
                  transform={'rotate(' + i * 5 + ' 300 210)'}
                />
              ))}
              <circle cx="300" cy="210" r="104" />
              <g fill="#ffdfad">
                <Star x={300} y={210} r={95} />
              </g>
            </g>
          )}
          <g fill="#fff0cd">
            <Star x={68} y={70} r={34} />
            <Star x={110} y={46} r={14} />
            <Star x={526} y={355} r={31} />
          </g>
        </svg>
      )}
    </div>
  )
}
