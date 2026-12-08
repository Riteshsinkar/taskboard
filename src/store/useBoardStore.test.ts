// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Replace the real database client with a stub that always succeeds,
// so these tests check the store's logic without any network.
vi.mock('../lib/supabase', () => {
  const ok = Promise.resolve({ error: null })
  const builder = {
    insert: () => ok,
    update: () => ({ eq: () => ok }),
    delete: () => ({ eq: () => ok }),
    select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }),
  }
  return { supabase: { from: () => builder } }
})

import { useBoardStore } from './useBoardStore'

const store = () => useBoardStore.getState()

function setup() {
  const boardId = store().addBoard('Website')
  store().addList(boardId, 'To do')
  store().addList(boardId, 'Done')
  const [todo, done] = store().boards[boardId].listIds
  return { boardId, todo, done }
}

describe('board store', () => {
  beforeEach(() => store().reset())

  it('adds lists in order with increasing positions', () => {
    const { todo, done } = setup()
    expect(store().lists[todo].position).toBeLessThan(store().lists[done].position)
  })

  it('adds cards to the end of a list', () => {
    const { todo } = setup()
    store().addCard(todo, 'A')
    store().addCard(todo, 'B')
    const [a, b] = store().lists[todo].cardIds
    expect(store().cards[a].title).toBe('A')
    expect(store().cards[b].title).toBe('B')
    expect(store().cards[a].position).toBeLessThan(store().cards[b].position)
  })

  it('moves a card to another list and places it before the first card there', () => {
    const { todo, done } = setup()
    store().addCard(todo, 'A')
    store().addCard(todo, 'B')
    store().addCard(done, 'X')
    const b = store().lists[todo].cardIds[1]
    const x = store().lists[done].cardIds[0]

    store().moveCard(b, done, 0)
    store().commitCardPosition(b)

    expect(store().lists[todo].cardIds).toHaveLength(1)
    expect(store().lists[done].cardIds).toEqual([b, x])
    expect(store().cards[b].position).toBeLessThan(store().cards[x].position)
  })

  it('gives a reordered card a position between its new neighbours', () => {
    const { todo } = setup()
    ;['A', 'B', 'C'].forEach((t) => store().addCard(todo, t))
    const [a, b, c] = store().lists[todo].cardIds

    store().moveCard(c, todo, 1) // A, C, B
    store().commitCardPosition(c)

    expect(store().lists[todo].cardIds).toEqual([a, c, b])
    expect(store().cards[c].position).toBeGreaterThan(store().cards[a].position)
    expect(store().cards[c].position).toBeLessThan(store().cards[b].position)
  })

  it('reorders lists', () => {
    const { boardId, todo, done } = setup()
    store().reorderLists(boardId, 1, 0)
    expect(store().boards[boardId].listIds).toEqual([done, todo])
    expect(store().lists[done].position).toBeLessThan(store().lists[todo].position)
  })

  it('removes a deleted board together with its lists and cards', () => {
    const { boardId, todo } = setup()
    store().addCard(todo, 'A')
    store().deleteBoard(boardId)
    expect(Object.keys(store().boards)).toHaveLength(0)
    expect(Object.keys(store().lists)).toHaveLength(0)
    expect(Object.keys(store().cards)).toHaveLength(0)
  })
})
