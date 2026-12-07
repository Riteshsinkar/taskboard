import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Board, Card, List } from '../types'

const uid = () => crypto.randomUUID()

const omit = <T,>(record: Record<string, T>, keys: string[]) => {
  const copy = { ...record }
  keys.forEach((k) => delete copy[k])
  return copy
}

interface BoardState {
  boards: Record<string, Board>
  lists: Record<string, List>
  cards: Record<string, Card>

  addBoard: (title: string) => string
  renameBoard: (boardId: string, title: string) => void
  deleteBoard: (boardId: string) => void

  addList: (boardId: string, title: string) => void
  renameList: (listId: string, title: string) => void
  deleteList: (boardId: string, listId: string) => void

  addCard: (listId: string, title: string) => void
  updateCard: (cardId: string, patch: Partial<Omit<Card, 'id'>>) => void
  deleteCard: (listId: string, cardId: string) => void

  // Phase 2: drag and drop
  reorderLists: (boardId: string, fromIndex: number, toIndex: number) => void
  moveCard: (cardId: string, toListId: string, toIndex: number) => void
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set) => ({
      boards: {},
      lists: {},
      cards: {},

      addBoard: (title) => {
        const id = uid()
        set((s) => ({
          boards: { ...s.boards, [id]: { id, title, listIds: [], createdAt: Date.now() } },
        }))
        return id
      },

      renameBoard: (boardId, title) =>
        set((s) => ({ boards: { ...s.boards, [boardId]: { ...s.boards[boardId], title } } })),

      // Deleting a board also removes its lists and cards (no orphans).
      deleteBoard: (boardId) =>
        set((s) => {
          const board = s.boards[boardId]
          if (!board) return s
          const cardIds = board.listIds.flatMap((lid) => s.lists[lid]?.cardIds ?? [])
          return {
            boards: omit(s.boards, [boardId]),
            lists: omit(s.lists, board.listIds),
            cards: omit(s.cards, cardIds),
          }
        }),

      addList: (boardId, title) =>
        set((s) => {
          const id = uid()
          const board = s.boards[boardId]
          return {
            lists: { ...s.lists, [id]: { id, title, cardIds: [] } },
            boards: { ...s.boards, [boardId]: { ...board, listIds: [...board.listIds, id] } },
          }
        }),

      renameList: (listId, title) =>
        set((s) => ({ lists: { ...s.lists, [listId]: { ...s.lists[listId], title } } })),

      deleteList: (boardId, listId) =>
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
        }),

      addCard: (listId, title) =>
        set((s) => {
          const id = uid()
          const list = s.lists[listId]
          return {
            cards: { ...s.cards, [id]: { id, title } },
            lists: { ...s.lists, [listId]: { ...list, cardIds: [...list.cardIds, id] } },
          }
        }),

      // One generic action for title, description, labels and due date.
      updateCard: (cardId, patch) =>
        set((s) => {
          const card = s.cards[cardId]
          if (!card) return s
          return { cards: { ...s.cards, [cardId]: { ...card, ...patch } } }
        }),

      deleteCard: (listId, cardId) =>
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
        }),

      reorderLists: (boardId, fromIndex, toIndex) =>
        set((s) => {
          const board = s.boards[boardId]
          if (!board || fromIndex === toIndex) return s
          const ids = [...board.listIds]
          const [moved] = ids.splice(fromIndex, 1)
          ids.splice(toIndex, 0, moved)
          return { boards: { ...s.boards, [boardId]: { ...board, listIds: ids } } }
        }),

      // One action covers both cases: reorder inside a list and move to another list.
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
    }),
    { name: 'taskboard-v1' } // localStorage key; swapped for an API in Phase 4
  )
)
