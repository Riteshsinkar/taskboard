import type { LabelId } from './labels'

// Normalized data model: each entity lives in its own record and
// refers to children by id. This makes updates cheap and is the
// shape drag-and-drop and a real API expect.
export interface Card {
  id: string
  title: string
  // Optional on purpose: cards saved in Phase 1 and 2 have none of these,
  // and optional fields mean old localStorage data keeps working.
  description?: string
  labels?: LabelId[]
  dueDate?: string // 'YYYY-MM-DD' (what <input type="date"> produces)
}

export interface List {
  id: string
  title: string
  cardIds: string[]
}

export interface Board {
  id: string
  title: string
  listIds: string[]
  createdAt: number
}
