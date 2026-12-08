import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Board, Card, List } from '../types'
import type { LabelId } from '../labels'

const uid = () => crypto.randomUUID()

const omit = <T,>(record: Record<string, T>, keys: string[]) => {
  const copy = { ...record }
  keys.forEach((k) => delete copy[k])
  return copy
}

// Fractional positions: to put an item between two others, take the midpoint.
// Moving an item then updates ONE row instead of renumbering the whole list.
const GAP = 1000
const positionBetween = (before?: number, after?: number) => {
  if (before === undefined && after === undefined) return GAP
  if (before === undefined) return (after as number) - GAP
  if (after === undefined) return before + GAP
  return (before + after) / 2
}

interface BoardRow { id: string; title: string; created_at: string }
interface ListRow { id: string; board_id: string; title: string; position: number }
interface CardRow {
  id: string
  list_id: string
  title: string
  description: string
  labels: string[]
  due_date: string | null
  position: number
}

// Rows arrive sorted by position, so pushing in order keeps the arrays sorted.
function buildState(boardRows: BoardRow[], listRows: ListRow[], cardRows: CardRow[]) {
  const boards: Record<string, Board> = {}
  const lists: Record<string, List> = {}
  const cards: Record<string, Card> = {}

  for (const r of boardRows) {
    boards[r.id] = { id: r.id, title: r.title, listIds: [], createdAt: Date.parse(r.created_at) }
  }
  for (const r of listRows) {
    lists[r.id] = { id: r.id, title: r.title, position: r.position, cardIds: [] }
    boards[r.board_id]?.listIds.push(r.id)
  }
  for (const r of cardRows) {
    cards[r.id] = {
      id: r.id,
      title: r.title,
      description: r.description || undefined,
      labels: r.labels as LabelId[],
      dueDate: r.due_date ?? undefined,
      position: r.position,
    }
    lists[r.list_id]?.cardIds.push(r.id)
  }
  return { boards, lists, cards }
}

type Status = 'idle' | 'loading' | 'ready' | 'error'

interface BoardState {
  boards: Record<string, Board>
  lists: Record<string, List>
  cards: Record<string, Card>
  status: Status
  error: string | null

  loadAll: () => Promise<void>
  reset: () => void
  flushPending: () => Promise<void>
  clearError: () => void

  addBoard: (title: string) => string
  renameBoard: (boardId: string, title: string) => void
  deleteBoard: (boardId: string) => void

  addList: (boardId: string, title: string) => void
  renameList: (listId: string, title: string) => void
  deleteList: (boardId: string, listId: string) => void

  addCard: (listId: string, title: string) => void
  updateCard: (cardId: string, patch: Partial<Omit<Card, 'id'>>) => void
  deleteCard: (listId: string, cardId: string) => void

  reorderLists: (boardId: string, fromIndex: number, toIndex: number) => void
  // moveCard only changes the local arrays (called many times during a drag).
  // commitCardPosition saves the final result once, when the drop happens.
  moveCard: (cardId: string, toListId: string, toIndex: number) => void
  commitCardPosition: (cardId: string) => void
}

const empty = {
  boards: {} as Record<string, Board>,
  lists: {} as Record<string, List>,
  cards: {} as Record<string, Card>,
  status: 'idle' as Status,
  error: null as string | null,
}

// Edits to a card are batched: typing in the description should not send a request per keystroke.
const pending = new Map<string, { row: Record<string, unknown>; timer: ReturnType<typeof setTimeout> }>()
let loadToken = 0 // ignores responses that arrive after logout

export const useBoardStore = create<BoardState>()((set, get) => {
  // Optimistic updates: the UI changes first, then we save.
  // If saving fails, show the error and re-sync from the database.
  const sync = async (op: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await op
    if (error) {
      set({ error: error.message })
      await get().loadAll()
    }
  }

  const flushCard = async (cardId: string) => {
    const entry = pending.get(cardId)
    if (!entry) return
    clearTimeout(entry.timer)
    pending.delete(cardId)
    await sync(supabase.from('cards').update(entry.row).eq('id', cardId))
  }

  return {
    ...empty,

    loadAll: async () => {
      const token = ++loadToken
      set((s) => (s.status === 'ready' ? s : { status: 'loading', error: null }))

      const [b, l, c] = await Promise.all([
        supabase.from('boards').select('id,title,created_at').order('created_at'),
        supabase.from('lists').select('id,board_id,title,position').order('position'),
        supabase
          .from('cards')
          .select('id,list_id,title,description,labels,due_date,position')
          .order('position'),
      ])
      if (token !== loadToken) return

      const failure = b.error ?? l.error ?? c.error
      if (failure) {
        set({ status: 'error', error: failure.message })
        return
      }
      set({
        ...buildState(b.data as BoardRow[], l.data as ListRow[], c.data as CardRow[]),
        status: 'ready',
      })
    },

    reset: () => {
      loadToken++
      pending.forEach((e) => clearTimeout(e.timer))
      pending.clear()
      set({ ...empty })
    },

    flushPending: async () => {
      await Promise.all([...pending.keys()].map(flushCard))
    },

    clearError: () => set({ error: null }),

    addBoard: (title) => {
      const id = uid() // the client creates the id so the UI can navigate immediately
      set((s) => ({
        boards: { ...s.boards, [id]: { id, title, listIds: [], createdAt: Date.now() } },
      }))
      void sync(supabase.from('boards').insert({ id, title }))
      return id
    },

    renameBoard: (boardId, title) => {
      set((s) => ({ boards: { ...s.boards, [boardId]: { ...s.boards[boardId], title } } }))
      void sync(supabase.from('boards').update({ title }).eq('id', boardId))
    },

    // The database cascades the delete to lists and cards (on delete cascade).
    deleteBoard: (boardId) => {
      set((s) => {
        const board = s.boards[boardId]
        if (!board) return s
        const cardIds = board.listIds.flatMap((lid) => s.lists[lid]?.cardIds ?? [])
        return {
          boards: omit(s.boards, [boardId]),
          lists: omit(s.lists, board.listIds),
          cards: omit(s.cards, cardIds),
        }
      })
      void sync(supabase.from('boards').delete().eq('id', boardId))
    },

    addList: (boardId, title) => {
      const board = get().boards[boardId]
      if (!board) return
      const id = uid()
      const lastId = board.listIds[board.listIds.length - 1]
      const position = positionBetween(lastId ? get().lists[lastId]?.position : undefined, undefined)
      set((s) => ({
        lists: { ...s.lists, [id]: { id, title, cardIds: [], position } },
        boards: { ...s.boards, [boardId]: { ...board, listIds: [...board.listIds, id] } },
      }))
      void sync(supabase.from('lists').insert({ id, board_id: boardId, title, position }))
    },

    renameList: (listId, title) => {
      set((s) => ({ lists: { ...s.lists, [listId]: { ...s.lists[listId], title } } }))
      void sync(supabase.from('lists').update({ title }).eq('id', listId))
    },

    deleteList: (boardId, listId) => {
      set((s) => {
        const board = s.boards[boardId]
        const list = s.lists[listId]
        if (!board || !list) return s
        return {
          boards: {
            ...s.boards,
            [boardId]: { ...board, listIds: board.listIds.filter((id) => id !== listId) },
          },
          lists: omit(s.lists, [listId]),
          cards: omit(s.cards, list.cardIds),
        }
      })
      void sync(supabase.from('lists').delete().eq('id', listId))
    },

    addCard: (listId, title) => {
      const list = get().lists[listId]
      if (!list) return
      const id = uid()
      const lastId = list.cardIds[list.cardIds.length - 1]
      const position = positionBetween(lastId ? get().cards[lastId]?.position : undefined, undefined)
      set((s) => ({
        cards: { ...s.cards, [id]: { id, title, position } },
        lists: { ...s.lists, [listId]: { ...list, cardIds: [...list.cardIds, id] } },
      }))
      void sync(supabase.from('cards').insert({ id, list_id: listId, title, position }))
    },

    updateCard: (cardId, patch) => {
      set((s) => {
        const card = s.cards[cardId]
        return card ? { cards: { ...s.cards, [cardId]: { ...card, ...patch } } } : s
      })

      // Map to database columns and merge with any edit still waiting to be sent.
      const existing = pending.get(cardId)
      if (existing) clearTimeout(existing.timer)
      const row: Record<string, unknown> = { ...existing?.row }
      if ('title' in patch) row.title = patch.title
      if ('description' in patch) row.description = patch.description ?? ''
      if ('labels' in patch) row.labels = patch.labels ?? []
      if ('dueDate' in patch) row.due_date = patch.dueDate ?? null
      pending.set(cardId, { row, timer: setTimeout(() => void flushCard(cardId), 600) })
    },

    deleteCard: (listId, cardId) => {
      const entry = pending.get(cardId)
      if (entry) {
        clearTimeout(entry.timer)
        pending.delete(cardId)
      }
      set((s) => {
        const list = s.lists[listId]
        if (!list) return s
        return {
          lists: {
            ...s.lists,
            [listId]: { ...list, cardIds: list.cardIds.filter((id) => id !== cardId) },
          },
          cards: omit(s.cards, [cardId]),
        }
      })
      void sync(supabase.from('cards').delete().eq('id', cardId))
    },

    reorderLists: (boardId, fromIndex, toIndex) => {
      const board = get().boards[boardId]
      if (!board || fromIndex === toIndex) return
      const ids = [...board.listIds]
      const [movedId] = ids.splice(fromIndex, 1)
      ids.splice(toIndex, 0, movedId)

      const i = ids.indexOf(movedId)
      const lists = get().lists
      const position = positionBetween(
        i > 0 ? lists[ids[i - 1]]?.position : undefined,
        i < ids.length - 1 ? lists[ids[i + 1]]?.position : undefined
      )
      set((s) => ({
        boards: { ...s.boards, [boardId]: { ...board, listIds: ids } },
        lists: { ...s.lists, [movedId]: { ...s.lists[movedId], position } },
      }))
      void sync(supabase.from('lists').update({ position }).eq('id', movedId))
    },

    moveCard: (cardId, toListId, toIndex) =>
      set((s) => {
        const fromList = Object.values(s.lists).find((l) => l.cardIds.includes(cardId))
        const toList = s.lists[toListId]
        if (!fromList || !toList) return s

        const without = fromList.cardIds.filter((id) => id !== cardId)

        if (fromList.id === toListId) {
          const ids = [...without]
          ids.splice(Math.min(toIndex, ids.length), 0, cardId)
          return { lists: { ...s.lists, [toListId]: { ...toList, cardIds: ids } } }
        }

        const target = [...toList.cardIds]
        target.splice(Math.min(toIndex, target.length), 0, cardId)
        return {
          lists: {
            ...s.lists,
            [fromList.id]: { ...fromList, cardIds: without },
            [toListId]: { ...toList, cardIds: target },
          },
        }
      }),

    commitCardPosition: (cardId) => {
      const s = get()
      const list = Object.values(s.lists).find((l) => l.cardIds.includes(cardId))
      if (!list) return
      const i = list.cardIds.indexOf(cardId)
      const posOf = (id?: string) => (id ? s.cards[id]?.position : undefined)
      const position = positionBetween(posOf(list.cardIds[i - 1]), posOf(list.cardIds[i + 1]))

      set((st) => ({ cards: { ...st.cards, [cardId]: { ...st.cards[cardId], position } } }))
      void sync(supabase.from('cards').update({ list_id: list.id, position }).eq('id', cardId))
    },
  }
})
