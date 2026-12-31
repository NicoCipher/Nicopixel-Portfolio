import type { Category } from '@/types'

// Older service records predate the category column.
export function serviceCategory(service: {
  category?: string | null
  title: string
}): Category {
  const { category, title } = service
  if (category === 'brand' || category === 'events' || category === 'print')
    return category
  if (/\bevents?\b/i.test(title)) return 'events'
  if (/\b(print|collateral|packaging)\b/i.test(title)) return 'print'
  return 'brand'
}
