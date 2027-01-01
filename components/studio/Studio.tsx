import Link from 'next/link'
import Image from '@/components/ui/Artwork'
import type { Project } from '@/types'
import { Motion } from './Motion'
import './studio.css'

type Props = {
  projects: Project[]
  title: string
  description: string
  eyebrow: string
}
export function Studio({ projects, title, description, eyebrow }: Props) {
  return (
    <div className="studio">
      <header id="top">
        <div className="twilight" aria-hidden="true"></div>
        <div className="midnight" aria-hidden="true"></div>
        <div className="hero">
          <Trail name="tail" />
          <div className="copy">
            <small>{eyebrow}</small>
            <h1
              className={
                title.trim().toLowerCase() === 'nicopixel'
                  ? 'wordmark'
                  : undefined
              }
            >
              {title}
            </h1>
            <p>{description}</p>
          </div>

          <div className="stage">
            <div className="orbit">
              <svg viewBox="0 0 500 500" aria-hidden="true">
                <path d="M-25 371C-113 227 475 -12 525 129" />
              </svg>
            </div>
            <div className="sky">
              <svg className="sun" viewBox="0 0 500 500" aria-hidden="true">
                <defs>
                  <linearGradient id="solar" x1="0" y1="0" x2=".32" y2="1">
                    <stop stopColor="#ffead1" />
                    <stop offset=".31" stopColor="#ffb477" />
                    <stop offset=".68" stopColor="#ff6c22" />
                    <stop offset="1" stopColor="#ff3000" />
                  </linearGradient>
                  <pattern
                    id="dot"
                    width="3"
                    height="3"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle
                      cx="1"
                      cy="1"
                      r=".76"
                      fill="#62141c"
                      opacity=".28"
                    />
                  </pattern>
                  <path
                    id="disc"
                    d="M250 50A200 200 0 0 1 450 250H430V270H450V290H430V310H410V330H430V350H390V370H410V390H370V410H350V430H310V450H210V430H170V410H130V390H110V370H90V350H70V310H50V290H70V270H50V250A200 200 0 0 1 250 50Z"
                  />
                </defs>
                <g className="core">
                  <use href="#disc" fill="url(#solar)" />
                  <use href="#disc" fill="url(#dot)" />
                  <path
                    d="M50 230h20v20H50zM90 310h20v20H90zM370 350h20v20h-20zM310 390h20v20h-20zM210 410h20v20h-20z"
                    fill="#501420"
                  />
                  <path
                    d="M30 290h20v20H30zM110 410h20v20h-20zM150 450h20v20h-20zM430 370h20v20h-20zM390 410h20v20h-20zM470 270h20v20h-20z"
                    fill="#ff6327"
                    className="flare"
                  />
                  <path
                    fill="#ffb196"
                    d="M90 70h20v20H90zM410 50h12v12h-12zM30 210h12v12H30zM350 450h12v12h-12z"
                  />
                </g>
              </svg>
            </div>

            <div className="orbit front">
              <svg viewBox="0 0 500 500" aria-hidden="true">
                <path id="track" d="M-25 371C23 494 574 244 525 129" />
                <g className="satellite">
                  <path
                    className="comet"
                    d="M0 -15L3 -3 15 0 3 3 0 15 -3 3 -15 0 -3 -3Z"
                  />
                  <animateMotion
                    dur="7s"
                    repeatCount="indefinite"
                    path="M-25 371C23 494 574 244 525 129C475 -12 -113 227 -25 371"
                  />
                </g>
              </svg>
            </div>
            <button
              className="hit"
              aria-label="Scatter and reassemble the logo"
            ></button>
          </div>
        </div>

        <div className="end">
          <Trail name="bank" />
          <Link className="label" href="#work">
            Selected work
          </Link>
          <small>Brand &nbsp; / &nbsp; Events &nbsp; / &nbsp; Print</small>
        </div>
      </header>
      <section id="work" aria-labelledby="work-title">
        <div className="nightwork" aria-hidden="true"></div>
        <div className="w-head">
          <div className="w-title">
            <h2 id="work-title">Selected work</h2>
            <svg className="w-star" aria-hidden="true" viewBox="0 0 11 11">
              <path d="M5 0h1v4h1V3h1V2h1V1h1v2H9v1H8v1h3v1H7v1h1v1h1v1h1v1H8V9H7V8H6v3H5V7H4v1H3v1H2v1H1V8h1V7h1V6H0V5h4V4H3V3H2V2H1V1h2v1h1v1h1Z" />
            </svg>
          </div>
          <Link className="w-all" href="/work">
            All projects ↗
          </Link>
        </div>
        <div className="w-strip">
          <Trail name="crop" />
          {projects.map((project, i) => {
            const lead =
              project.slug === 'ephanie-couture-brand-identity'
                ? project.images?.[0]
                : project.slug === 'kemora-logo'
                  ? project.images?.[3]
                  : null
            const cover = lead || project.cover_image || project.images?.[0]
            const detail = project.images?.find((src) => src !== cover)
            return (
              <Link
                className="w-piece"
                data-project={project.slug}
                href={'/work/' + project.slug}
                key={project.id}
              >
                <div className="w-art">
                  {cover && (
                    <Image
                      src={cover}
                      alt={project.title}
                      fill
                      sizes={
                        i === 0
                          ? '(max-width: 800px) 90vw, 46vw'
                          : '(max-width: 560px) 90vw, 46vw'
                      }
                      loading={i === 0 ? 'eager' : 'lazy'}
                    />
                  )}
                  {detail && <Image src={detail} alt="" fill sizes="46vw" />}
                </div>
                <div className="w-caption">
                  <div>
                    <div className="w-type">
                      {String(i + 1).padStart(2, '0')} <i /> {project.category}
                    </div>
                    <h3>{project.title}</h3>
                  </div>
                  <span className="w-go" aria-hidden="true">
                    ↗
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
      <Motion />
    </div>
  )
}

const trails = {
  tail: [
    '...........1.23',
    '.......s..2.12.',
    '......1..31....',
    '....4..1.......',
    's..............',
  ],
  bank: [
    '..s...............',
    '1...1......s......',
    '31.2...s..........',
    '12.13...2.....s...',
    '3312.124..1.2....s',
  ],
  crop: [
    '...s..',
    '....1.',
    '..1.23',
    '...23.',
    '.s..12',
    '....4.',
    '.....1',
    '....s.',
  ],
}
function Trail({ name }: { name: keyof typeof trails }) {
  const rows = trails[name]
  return (
    <svg
      className={'trace ' + name}
      aria-hidden="true"
      viewBox={'0 0 ' + rows[0].length + ' ' + rows.length}
    >
      {rows.map((row, y) =>
        [...row].map((tile, x) => {
          if (tile === '.') return null
          const size = tile === 's' ? 0.4 : 1
          return (
            <rect
              key={x + '-' + y}
              x={x + (1 - size) / 2}
              y={y + (1 - size) / 2}
              width={size}
              height={size}
              opacity={
                tile === 's' ? 0.68 : [0, 0.14, 0.34, 0.6, 1][Number(tile)]
              }
              fill={tile === '4' ? 'var(--hot,#ff692d)' : 'currentColor'}
            />
          )
        }),
      )}
    </svg>
  )
}
