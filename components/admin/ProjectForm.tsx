'use client'
import { optimiseImage } from './optimiseImage'
import {EditorialPreview} from './EditorialPreview'
import {Visibility} from './Publication'
import {refreshPublication} from './refresh'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Project } from '@/types'
import Image from 'next/image'

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '12px 16px',
  background: 'var(--desk-surface)', border: '1px solid var(--desk-line)',
  color: 'var(--desk-ink)', fontSize: 14, outline: 'none',
  fontFamily: 'inherit', transition: 'border-color 0.2s',
}
const labelStyle: React.CSSProperties = {
  fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase',
  color: 'var(--desk-muted)', display: 'block', marginBottom: 8,
}

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function ProjectForm({ project }: { project?: Project }) {
  const router = useRouter()
  const isEdit = !!project

  const [form, setForm] = useState({
    title: project?.title ?? '',
    slug: project?.slug ?? '',
    category: project?.category ?? 'brand',
    description: project?.description ?? '',
    featured: project?.featured ?? false,
    published: project?.published ?? false,
    sort_order: project?.sort_order ?? 0,
    seo_title: (project as unknown as Record<string,string>)?.seo_title ?? '',
    seo_description: (project as unknown as Record<string,string>)?.seo_description ?? '',
    client_name: (project as unknown as Record<string,string>)?.client_name ?? '',
    industry: (project as unknown as Record<string,string>)?.industry ?? '',
    brief: (project as unknown as Record<string,string>)?.brief ?? '',
    challenge: (project as unknown as Record<string,string>)?.challenge ?? '',
    approach: (project as unknown as Record<string,string>)?.approach ?? '',
    outcome: (project as unknown as Record<string,string>)?.outcome ?? '',
    results: (project as unknown as Record<string,string>)?.results ?? '',
    is_case_study: (project as unknown as Record<string,boolean>)?.is_case_study ?? false,
  })
  const [coverImage, setCoverImage] = useState<string>(project?.cover_image ?? '')
  const [images, setImages] = useState<string[]>(project?.images ?? [])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const uploadImage = async (file: File): Promise<string | null> => {
    const supabase = createClient()
    file = await optimiseImage(file)
    const ext = file.name.split('.').pop()
    const path = `projects/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('nicopixel').upload(path, file, { upsert: true })
    if (error) { alert(`Couldn't upload image: ${error.message}`); return null }
    const { data } = supabase.storage.from('nicopixel').getPublicUrl(path)
    return data.publicUrl
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const url = await uploadImage(file)
    if (url) setCoverImage(url)
    setUploading(false)
  }

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    setUploading(true)
    const urls = await Promise.all(files.map(uploadImage))
    setImages(prev => [...prev, ...urls.filter(Boolean) as string[]])
    setUploading(false)
  }

  const handleSave = async () => {
    if (!form.title || !form.slug) { setError('Title and slug are required.'); return }
    setSaving(true)
    setError('')
    const supabase = createClient()
    const payload = { ...form, cover_image: coverImage || null, images }

    const { error } = isEdit
      ? await supabase.from('projects').update(payload).eq('id', project.id)
      : await supabase.from('projects').insert(payload)

    if (error) { setError(error.message); setSaving(false); return }
    await refreshPublication()
    router.push('/admin/projects')
    router.refresh()
  }

  return (
    <div style={{ maxWidth: 800 }}>
      <EditorialPreview draft={form} cover={coverImage} images={images}/>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Title */}
        <div>
          <label style={labelStyle}>Title *</label>
          <input style={inputStyle} value={form.title}
            onChange={e => {
              const title = e.target.value
              setForm(f => ({ ...f, title, slug: isEdit ? f.slug : slugify(title) }))
            }}
            onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')}
            placeholder="Project title"
          />
        </div>

        {/* Slug */}
        <div>
          <label style={labelStyle}>Slug * <span style={{ color: 'var(--desk-muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(URL identifier)</span></label>
          <input style={inputStyle} value={form.slug}
            onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))}
            onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')}
            placeholder="project-slug"
          />
        </div>

        {/* Category */}
        <div>
          <label style={labelStyle}>Category *</label>
          <select style={{ ...inputStyle, appearance: 'none' }}
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value as 'brand' | 'events' | 'print' }))}
            onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')}
          >
            <option value="brand">Brand</option>
            <option value="events">Events</option>
            <option value="print">Print</option>
          </select>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Description</label>
          <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={4}
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')}
            placeholder="Describe the project..."
          />
        </div>

        {/* Cover image */}
        <div>
          <label style={labelStyle}>Cover Image</label>
          {coverImage && (
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16/7', marginBottom: 12, background: 'var(--desk-surface)', overflow: 'hidden' }}>
              <Image src={coverImage} alt="Cover" fill style={{ objectFit: 'cover' }} />
              <button onClick={() => setCoverImage('')} style={{
                position: 'absolute', top: 8, right: 8,
                background: 'var(--desk-action)', border: 'none', color: 'white',
                width: 28, height: 28, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>×</button>
            </div>
          )}
          <label style={{
            display: 'inline-block', padding: '10px 20px',
            border: '1px dashed var(--desk-line)', color: 'var(--desk-muted)',
            fontSize: 12, letterSpacing: '0.1em',
            textTransform: 'uppercase', cursor: 'pointer',
          }}>
            {uploading ? 'Uploading...' : '+ Upload Cover'}
            <input type="file" accept="image/*" onChange={handleCoverUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {/* Gallery images */}
        <div>
          <label style={labelStyle}>Gallery Images</label>
          {images.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
              {images.map((img, i) => (
                <div key={i} style={{ position: 'relative', aspectRatio: '1', background: 'var(--desk-surface)', overflow: 'hidden' }}>
                  <Image src={img} alt={`Gallery ${i}`} fill style={{ objectFit: 'cover' }} />
                  <button onClick={() => setImages(imgs => imgs.filter((_, j) => j !== i))} style={{
                    position: 'absolute', top: 4, right: 4,
                    background: 'var(--desk-action)', border: 'none', color: 'white',
                    width: 22, height: 22, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>×</button>
                </div>
              ))}
            </div>
          )}
          <label style={{
            display: 'inline-block', padding: '10px 20px',
            border: '1px dashed var(--desk-line)', color: 'var(--desk-muted)',
            fontSize: 12, letterSpacing: '0.1em',
            textTransform: 'uppercase', cursor: 'pointer',
          }}>
            {uploading ? 'Uploading...' : '+ Add Images'}
            <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {/* Sort order */}
        <div>
          <label style={labelStyle}>Sort Order <span style={{ color: 'var(--desk-muted)', textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>(lower = first)</span></label>
          <input style={{ ...inputStyle, width: 100 }} type="number"
            value={form.sort_order}
            onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
            onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')}
          />
        </div>

        {/* Case Study */}
        <div style={{ paddingTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--desk-accent)', margin: 0 }}>Case Study</p>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.is_case_study} onChange={e=>setForm({...form,is_case_study:e.target.checked})}/>
              <span style={{ fontSize: 11, color: 'var(--desk-muted)' }}>Show as case study</span>
            </label>
          </div>

          {form.is_case_study && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, background: 'var(--desk-surface)', border: '1px solid var(--desk-line)', padding: 20, marginBottom: 4 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>Client Name</label>
                  <input style={inputStyle} value={form.client_name} onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))} onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')} onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')} placeholder="e.g. Kemora Essentials" />
                </div>
                <div>
                  <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>Industry</label>
                  <input style={inputStyle} value={form.industry} onChange={e => setForm(f => ({ ...f, industry: e.target.value }))} onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')} onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')} placeholder="e.g. Skincare, Retail" />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>Brief</label>
                <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={2} value={form.brief} onChange={e => setForm(f => ({ ...f, brief: e.target.value }))} onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')} onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')} placeholder="What the client asked for, in a sentence or two." />
              </div>
              <div>
                <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>Challenge</label>
                <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={3} value={form.challenge} onChange={e => setForm(f => ({ ...f, challenge: e.target.value }))} onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')} onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')} placeholder="The problem that needed solving — be specific." />
              </div>
              <div>
                <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>Approach</label>
                <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={3} value={form.approach} onChange={e => setForm(f => ({ ...f, approach: e.target.value }))} onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')} onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')} placeholder="How you thought through and tackled the challenge." />
              </div>
              <div>
                <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>Outcome</label>
                <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={3} value={form.outcome} onChange={e => setForm(f => ({ ...f, outcome: e.target.value }))} onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')} onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')} placeholder="What was delivered and how it was received." />
              </div>
              <div>
                <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>Results <span style={{ color: 'var(--desk-muted)', textTransform: 'none', letterSpacing: 0 }}>(optional, if available)</span></label>
                <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={2} value={form.results} onChange={e => setForm(f => ({ ...f, results: e.target.value }))} onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')} onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')} placeholder="e.g. 40% increase in social engagement, sold out launch." />
              </div>
            </div>
          )}
        </div>

        {/* SEO */}
        <div style={{ paddingTop: 8 }}>
          <p style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--desk-accent)', marginBottom: 16 }}>SEO (Search Engine)</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>
                SEO Title <span style={{ color: 'var(--desk-muted)', textTransform: 'none', letterSpacing: 0 }}>(defaults to project title)</span>
              </label>
              <input style={inputStyle} value={form.seo_title}
                onChange={e => setForm(f => ({ ...f, seo_title: e.target.value }))}
                onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')}
                onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')}
                placeholder={form.title || 'Project title for Google'}
              />
            </div>
            <div>
              <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--desk-muted)', display: 'block', marginBottom: 6 }}>
                SEO Description <span style={{ color: 'var(--desk-muted)', textTransform: 'none', letterSpacing: 0 }}>(shown in Google results)</span>
              </label>
              <textarea style={{ ...inputStyle, resize: 'vertical' }} rows={2} value={form.seo_description}
                onChange={e => setForm(f => ({ ...f, seo_description: e.target.value }))}
                onFocus={e => (e.target.style.borderColor = 'var(--desk-accent)')}
                onBlur={e => (e.target.style.borderColor = 'var(--desk-line)')}
                placeholder="Brief description for search results (150 characters ideal)..."
                maxLength={160}
              />
              <p style={{ fontSize: 10, color: 'var(--desk-muted)', marginTop: 4 }}>{form.seo_description.length}/160</p>
            </div>
          </div>
        </div>

        <label className="desk-feature"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/> Feature on homepage <small>First three live projects in portfolio order</small></label>
  <Visibility live={form.published} onChange={published=>setForm({...form,published})}/>
  {error && <p style={{ fontSize: 13, color: 'var(--desk-accent)' }}>{error}</p>}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 16, paddingTop: 8 }}>
          <button onClick={handleSave} disabled={saving || uploading} style={{
            padding: '12px 32px', background: saving ? 'var(--desk-line)' : 'var(--desk-action)',
            color: 'white', border: 'none', fontSize: 12, fontWeight: 600,
            letterSpacing: '0.12em', textTransform: 'uppercase',
            fontFamily: 'inherit', transition: 'background 0.2s',
          }}>
            {saving ? 'Saving...' : form.published ? (project?.published?'Update live project':'Publish project') : (project?.published?'Unpublish & save draft':'Save draft')}
          </button>
          <button onClick={() => router.push('/admin/projects')} style={{
            padding: '12px 24px', background: 'transparent',
            color: 'var(--desk-muted)', border: '1px solid var(--desk-line)',
            fontSize: 12, fontWeight: 600, letterSpacing: '0.12em',
            textTransform: 'uppercase', fontFamily: 'inherit',
          }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
