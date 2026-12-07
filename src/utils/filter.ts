import type { Card } from '../types'
import type { LabelId } from '../labels'

// Text must appear in the title or description; if labels are selected,
// the card needs at least one of them.
export function matchesFilter(card: Card, query: string, labelFilter: LabelId[]) {
  const q = query.trim().toLowerCase()
  if (q) {
    const haystack = `${card.title} ${card.description ?? ''}`.toLowerCase()
    if (!haystack.includes(q)) return false
  }
  if (labelFilter.length > 0) {
    if (!card.labels?.some((l) => labelFilter.includes(l))) return false
  }
  return true
}
