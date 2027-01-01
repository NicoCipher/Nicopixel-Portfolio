import { serviceCategory } from '@/lib/serviceCategory'
import { AnimatedStat } from '@/components/ui/AnimatedStat'
import Image from '@/components/ui/Artwork'
import Link from 'next/link'
import type { Project } from '@/types'
import './practice.css'

type Service = {
  id: string
  title: string
  category?: string | null
  description: string | null
  deliverables: string[] | null
}
type Sample = Pick<Project, 'slug' | 'category' | 'cover_image' | 'images'>
type Props = {
  stats: { num: string; label: string }[]
  services: Service[]
  projects: Project[]
  samples: Sample[]
}

function serviceArt(category: string, projects: Project[], samples: Sample[]) {
  const used = new Set(
    projects.flatMap((p) => [
      p.cover_image || p.images?.[0],
      p.images?.find((src) => src !== (p.cover_image || p.images?.[0])),
    ]),
  )
  const covers = samples
    .filter((p) => p.category === category)
    .map((p) => p.cover_image)
  const frames = samples
    .filter((p) => p.category === category)
    .flatMap((p) => p.images || [])
  const gallery = (slug: string) =>
    samples.find((p) => p.slug === slug)?.images ?? []
  const applications =
    category === 'print'
      ? [
          gallery('kemora-logo')[3],
          gallery('ephanie-couture-brand-identity')[1],
        ]
      : []
  const candidates = Array.from(
    new Set(
      [...covers, ...applications, ...frames].filter(
        (src): src is string => !!src,
      ),
    ),
  )
  const fresh = candidates.filter((src) => !used.has(src))
  return (fresh.length ? fresh : candidates).slice(0, 2)
}

function BrandStudy() {
  return (
    <div className="np-blueprint">
      <svg viewBox="0 0 400 180" aria-hidden="true">
        <defs>
          <pattern
            width="20"
            height="20"
            id="np-cells"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M20 0H0V20"
              stroke="currentColor"
              strokeWidth=".7"
              fill="none"
              opacity=".55"
            />
          </pattern>
        </defs>
        <rect width="400" height="180" fill="url(#np-cells)" />
        <image
          href="/brand/logo-peach.svg"
          x="116"
          y="21"
          width="168"
          height="134"
        />
        <g stroke="currentColor" strokeWidth=".7" fill="none">
          <path d="M120 0V180M280 0V180M0 28H400M0 148H400M0 88H400M200 0V180" />
          {[120, 280].flatMap((x) =>
            [28, 148].map((y) => (
              <rect
                key={x + '-' + y}
                x={x - 3}
                y={y - 3}
                width="6"
                height="6"
                fill="#311527"
              />
            )),
          )}
        </g>
        {['#ff5827', '#ffb196', '#f5efe4'].map((fill, i) => (
          <rect
            key={fill}
            fill={fill}
            x={324 + i * 18}
            y="125"
            width="16"
            height="16"
          />
        ))}
      </svg>
    </div>
  )
}

export function Practice({ stats, services, projects, samples }: Props) {
  return (
    <>
      <section
        id="experience"
        className="np-experience"
        aria-labelledby="experience-title"
      >
        <div>
          <Link href="/about">
            <div className="np-print">
              <Image src="/brand/taiwo.webp" alt="" width={450} height={450} />
            </div>
            <div>
              <h2 id="experience-title">
                My
                <br />
                experience
              </h2>
              <span>About me ↗</span>
            </div>
          </Link>
          <dl>
            {stats.map(({ num, label }, i) => (
              <div key={i}>
                <dt>{label}</dt>
                <dd>
                  <AnimatedStat
                    value={num}
                    label=""
                    numClass="np-tally"
                    startDelay={i * 90}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      {!!services.length && (
        <section
          id="services"
          className="np-practice"
          aria-labelledby="practice-title"
        >
          <header>
            <h2 id="practice-title">What I do</h2>
            <Link href="/services">All services ↗</Link>
          </header>
          {services.map((service, i) => {
            const category = serviceCategory(service)
            const art = serviceArt(category, projects, samples)
            return (
              <Link
                key={service.id}
                href={'/services#service-' + service.id}
                className="np-discipline"
              >
                <div className="np-sample" aria-hidden="true">
                  {art.length ? (
                    art.map((src) => (
                      <div key={src}>
                        <Image
                          fill
                          src={src}
                          sizes="(max-width:720px) 60vw, 23vw"
                          alt=""
                        />
                      </div>
                    ))
                  ) : category === 'events' ? (
                    <div className="np-gig">
                      <b>
                        AFTER
                        <br />
                        GLOW
                      </b>
                      <span>Admit one</span>
                    </div>
                  ) : (
                    <BrandStudy />
                  )}
                </div>
                <div className="np-offer">
                  <small>{String(i + 1).padStart(2, '0')}</small>
                  <h3>{service.title}</h3>
                  <span aria-hidden="true">↗</span>
                  <p>
                    {service.deliverables?.length
                      ? service.deliverables.slice(0, 4).join('  /  ')
                      : service.description}
                  </p>
                </div>
              </Link>
            )
          })}
        </section>
      )}
    </>
  )
}
