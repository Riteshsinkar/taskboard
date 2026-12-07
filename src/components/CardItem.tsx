import { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useBoardStore } from '../store/useBoardStore'
import EditableTitle from './EditableTitle'

// Each card subscribes only to its own record, so editing one card
// does not re-render the others.
function CardItem({ listId, cardId }: { listId: string; cardId: string }) {
  const card = useBoardStore((s) => s.cards[cardId])
  const renameCard = useBoardStore((s) => s.renameCard)
  const deleteCard = useBoardStore((s) => s.deleteCard)

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: cardId, data: { type: 'card' } })

  if (!card) return null

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`card ${isDragging ? 'is-dragging' : ''}`}
    >
      {/* Only the handle starts a drag, so clicking the title still edits it
          and keyboard users get a real button (Space to lift, arrows to move). */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="handle"
        aria-label={`Move card ${card.title}`}
        {...attributes}
        {...listeners}
      >
        ⋮⋮
      </button>
      <EditableTitle value={card.title} onSave={(t) => renameCard(cardId, t)} />
      <button
        type="button"
        className="icon-btn"
        aria-label={`Delete card ${card.title}`}
        onClick={() => deleteCard(listId, cardId)}
      >
        ×
      </button>
    </li>
  )
}

export default memo(CardItem)
