// A fixed label palette keeps Phase 3 simple. Making labels editable
// per board is a good "what I'd do next" answer in an interview.
export const LABELS = [
  { id: 'bug', name: 'Bug', color: '#d9453b' },
  { id: 'feature', name: 'Feature', color: '#2f5bea' },
  { id: 'design', name: 'Design', color: '#9b51e0' },
  { id: 'urgent', name: 'Urgent', color: '#e07b00' },
  { id: 'docs', name: 'Docs', color: '#1f9d6b' },
  { id: 'research', name: 'Research', color: '#0f8aa8' },
] as const

export type LabelId = (typeof LABELS)[number]['id']

export const getLabel = (id: string) => LABELS.find((l) => l.id === id)
