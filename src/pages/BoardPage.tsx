import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { horizontalListSortingStrategy, sortableKeyboardCoordinates, SortableContext } from '@dnd-kit/sortable'
import { useBoardStore } from '../store/useBoardStore'
import type { List } from '../types'
import { useUiStore } from '../store/useUiStore'
import CardModal from '../components/CardModal'
import FilterBar from '../components/FilterBar'
import AddForm from '../components/AddForm'
import EditableTitle from '../components/EditableTitle'
import ListColumn from '../components/ListColumn'

type DragKind = 'card' | 'list'

// Resolve which list an id belongs to: the id may be a list or a card.
const findListId = (id: string): string | undefined => {
  const { lists } = useBoardStore.getState()
  if (lists[id]) return id
  return Object.values(lists).find((l) => l.cardIds.includes(id))?.id
}

// While dragging a list, ignore cards as drop targets.
const collisionDetection: CollisionDetection = (args) => {
  if (args.active.data.current?.type === 'list') {
    return closestCorners({
      ...args,
      droppableContainers: args.droppableContainers.filter((c) => c.data.current?.type === 'list'),
    })
  }
  return closestCorners(args)
}

function DragPreview({ id, kind }: { id: string; kind: DragKind }) {
  const card = useBoardStore((s) => s.cards[id])
  const list = useBoardStore((s) => s.lists[id])
  if (kind === 'card' && card) return <div className="card card-overlay">{card.title}</div>
  if (kind === 'list' && list) {
    return (
      <div className="list list-overlay">
        <strong>{list.title}</strong>
        <span className="count">{list.cardIds.length}</span>
      </div>
    )
  }
  return null
}

export default function BoardPage() {
  const { boardId = '' } = useParams()
  const board = useBoardStore((s) => s.boards[boardId])
  const renameBoard = useBoardStore((s) => s.renameBoard)
  const addList = useBoardStore((s) => s.addList)
  const moveCard = useBoardStore((s) => s.moveCard)
  const reorderLists = useBoardStore((s) => s.reorderLists)
  const commitCardPosition = useBoardStore((s) => s.commitCardPosition)

  const [active, setActive] = useState<{ id: string; kind: DragKind } | null>(null)
  const openCardId = useUiStore((s) => s.openCardId)
  // Lists as they were when a drag began, so a cancelled drag can be undone.
  const snapshot = useRef<Record<string, List> | null>(null)

  // Leaving a board (or switching boards) closes the modal and clears filters.
  useEffect(
    () => () => {
      useUiStore.getState().closeCard()
      useUiStore.getState().clearFilters()
    },
    [boardId]
  )

  const sensors = useSensors(
    // Require a small movement so a plain click never starts a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  if (!board) {
    return (
      <main className="page">
        <h1 className="page-title">Board not found</h1>
        <p className="empty">It may have been deleted. <Link to="/">Back to your boards</Link></p>
      </main>
    )
  }

  const handleDragStart = (e: DragStartEvent) => {
    snapshot.current = useBoardStore.getState().lists
    setActive({ id: String(e.active.id), kind: e.active.data.current?.type as DragKind })
  }

  // Cards: when hovering a different list, move the card there immediately
  // so the target list opens a gap while you drag.
  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || active.data.current?.type !== 'card') return

    const activeId = String(active.id)
    const overId = String(over.id)
    const fromListId = findListId(activeId)
    const toListId = findListId(overId)
    if (!fromListId || !toListId || fromListId === toListId) return

    const toList = useBoardStore.getState().lists[toListId]
    let index = toList.cardIds.length // hovering the list itself: drop at the end
    if (over.data.current?.type === 'card') {
      const overIndex = toList.cardIds.indexOf(overId)
      const dragged = active.rect.current.translated
      const isBelow = !!dragged && dragged.top > over.rect.top + over.rect.height / 2
      index = overIndex + (isBelow ? 1 : 0)
    }
    moveCard(activeId, toListId, index)
  }

  const restoreSnapshot = () => {
    if (snapshot.current) useBoardStore.setState({ lists: snapshot.current })
    snapshot.current = null
  }

  const handleDragCancel = () => {
    setActive(null)
    restoreSnapshot()
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActive(null)
    if (!over) {
      restoreSnapshot() // dropped outside any list: undo the live moves
      return
    }

    const activeId = String(active.id)
    const overId = String(over.id)
    const state = useBoardStore.getState()
    snapshot.current = null

    if (active.data.current?.type === 'list') {
      const target = findListId(overId)
      if (!target || target === activeId) return
      const ids = state.boards[boardId].listIds
      reorderLists(boardId, ids.indexOf(activeId), ids.indexOf(target))
      return
    }

    // Card: cross-list moves already happened locally in dragOver; finish same-list ordering,
    // then save the final list and position to the database ONCE.
    const listId = findListId(activeId)
    if (!listId) return
    if (!state.lists[overId] && findListId(overId) === listId) {
      const ids = state.lists[listId].cardIds
      const to = ids.indexOf(overId)
      if (ids.indexOf(activeId) !== to) moveCard(activeId, listId, to)
    }
    commitCardPosition(activeId)
  }

  return (
    <main className="board-page">
      <div className="board-bar">
        <Link to="/" className="back">All boards</Link>
        <EditableTitle className="board-title" value={board.title} onSave={(t) => renameBoard(boardId, t)} />
        <FilterBar />
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="lists">
          <SortableContext items={board.listIds} strategy={horizontalListSortingStrategy}>
            {board.listIds.map((id) => (
              <ListColumn key={id} boardId={boardId} listId={id} />
            ))}
          </SortableContext>
          <div className="list list-new">
            <AddForm
              triggerLabel={board.listIds.length ? 'Add another list' : 'Add your first list'}
              placeholder="List name, e.g. To do"
              submitLabel="Add list"
              onAdd={(t) => addList(boardId, t)}
            />
          </div>
        </div>

        <DragOverlay>{active ? <DragPreview id={active.id} kind={active.kind} /> : null}</DragOverlay>
      </DndContext>

      {openCardId && <CardModal key={openCardId} cardId={openCardId} />}
    </main>
  )
}
