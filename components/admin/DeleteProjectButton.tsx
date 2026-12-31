'use client'
import {refreshPublication} from './refresh'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function DeleteProjectButton({ id }: { id: string }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm('Delete this project? This cannot be undone.')) return
    const supabase = createClient()
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) { alert(`Couldn't delete: ${error.message}`); return }
    await refreshPublication()
    router.refresh()
  }

  return (
    <button onClick={handleDelete} style={{
      fontSize: 11, color: 'var(--desk-accent)', background: 'none',
      border: 'none', fontFamily: 'inherit',
      transition: 'opacity 0.2s',
    }}>
      Delete
    </button>
  )
}
