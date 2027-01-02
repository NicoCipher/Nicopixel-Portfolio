export const deliverables = [
  ['logo', 'Logo design', 'Brand identity'],
  ['guide', 'Brand guidelines', 'Brand identity'],
  ['social', 'Social media kit', 'Brand identity'],
  ['poster', 'Event poster', 'Event design'],
  ['invitation', 'Invitation suite', 'Event design'],
  ['packaging', 'Packaging', 'Print or packaging'],
  ['brochure', 'Brochure', 'Print or packaging'],
] as const
export const rateKeys = deliverables.flatMap(([key]) =>
  ['min', 'max'].map((k) => 'rate_' + key + '_' + k),
)
export function estimate(ids: string[], rates: Record<string, string>) {
  const items = deliverables.filter(([key]) => ids.includes(key))
  if (!items.length) return ''
  let min = 0,
    max = 0
  for (const [key] of items) {
    const low = Number(rates['rate_' + key + '_min']),
      high = Number(rates['rate_' + key + '_max'])
    if (
      !Number.isSafeInteger(low) ||
      !Number.isSafeInteger(high) ||
      low <= 0 ||
      high < low
    )
      return ''
    min += low
    max += high
  }
  const fmt = (v: number) => '₦' + v.toLocaleString('en-NG')
  return min === max ? fmt(min) : fmt(min) + '–' + fmt(max)
}
