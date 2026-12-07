// Normalized data model: each entity lives in its own record and
// refers to children by id. This makes updates cheap and is the
// shape drag-and-drop (Phase 2) and a real API (Phase 4) expect.
export interface Card {
  id: string
  title: string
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
