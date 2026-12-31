'use client'
import { useRef } from 'react'
import Image from 'next/image'
import Markdown from 'react-markdown'
import { Cover } from '@/app/(public)/blog/Cover'

type Draft = { title: string; category: string; slug: string } & (
  | { content: string; excerpt: string }
  | {
      description: string
      is_case_study: boolean
      brief: string
      challenge: string
      approach: string
      outcome: string
      results: string
    }
)
export function EditorialPreview({
  draft,
  cover,
  images = [],
}: {
  draft: Draft
  cover: string
  images?: string[]
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const article = 'content' in draft
  const art = Array.from(new Set([cover, ...images].filter(Boolean)))
  return (
    <div className="desk-proof">
      <button
        type="button"
        onClick={() => {
          dialog.current?.showModal()
          dialog.current?.scrollTo(0, 0)
        }}
      >
        Preview {article ? 'post' : 'project'} ↗
      </button>
      <dialog ref={dialog} aria-label="Content preview">
        <header>
          <small>Preview · {draft.category}</small>
          <button type="button" onClick={() => dialog.current?.close()}>
            Close ×
          </button>
        </header>
        <article>
          <h2>{draft.title || 'Untitled'}</h2>
          {article ? (
            <>
              <p>{draft.excerpt}</p>
              <Cover
                post={{
                  ...draft,
                  id: 'preview',
                  cover_image: cover || null,
                  published_at: null,
                }}
              />
              <Markdown components={{ a: ({ children }) => <u>{children}</u> }}>
                {draft.content}
              </Markdown>
            </>
          ) : (
            <>
              <p>{draft.description}</p>
              {art.map((src, i) => (
                <Image
                  key={src}
                  src={src}
                  width={960}
                  height={680}
                  sizes="(max-width:800px) 90vw, 700px"
                  alt={draft.title + ' artwork ' + (i + 1)}
                />
              ))}
              {draft.is_case_study &&
                (
                  [
                    'brief',
                    'challenge',
                    'approach',
                    'outcome',
                    'results',
                  ] as const
                ).map(
                  (key) =>
                    draft[key] && (
                      <section key={key}>
                        <h3>{key}</h3>
                        <p>{draft[key]}</p>
                      </section>
                    ),
                )}
            </>
          )}
        </article>
      </dialog>
    </div>
  )
}
