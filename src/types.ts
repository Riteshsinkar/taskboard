import type { LabelId } from './labels'

// The store keeps a normalized cache of what is in the database.
// Parents list their children by id; `position` is what the database sorts by.
export interface Card {
  id: string
  title: string
  description?: string
  labels?: LabelId[]
  dueDate?: string // 'YYYY-MM-DD'
  position: number
}

export interface List {
  id: string
  title: string
  cardIds: string[]
  position: number
}

export interface Board {
  id: string
  title: string
  listIds: string[]
  createdAt: number
}
