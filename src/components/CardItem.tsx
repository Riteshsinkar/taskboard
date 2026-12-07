import { memo, type CSSProperties } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useBoardStore } from '../store/useBoardStore'
import { useUiStore } from '../store/useUiStore'
import { getLabel } from '../labels'
import { dueStatus, formatDue } from '../utils/dates'
import { matchesFilter } from '../utils/filter'

// Each card subscribes only to its own record, so editing one card
// does not re-render the others.
function CardItem({ listId, cardId }: { listId: string; cardId: string }) {
  const card = useBoardStore((s) => s.cards[cardId])
  const deleteCard = useBoardStore((s) => s.deleteCard)
  const openCard = useUiStore((s) => s.openCard)
  const query = useUiStore((s) => s.query)
  const labelFilter = useUiStore((s) => s.labelFilter)

  // Reordering while some cards are hidden would make indexes ambiguous,
  // so dragging is paused whenever a filter is active.
  const filtering = query.trim() !== '' || labelFilter.length > 0

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: cardId, data: { type: 'card' }, disabled: filtering })

  if (!card || !matchesFilter(card, query, labelFilter)) return null

  const labels = (card.labels ?? []).map(getLabel).filter((l) => l !== undefined)
  const status = card.dueDate ? dueStatus(card.dueDate) : null

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`card ${isDragging ? 'is-dragging' : ''}`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="handle"
        aria-label={`Move card ${card.title}`}
        disabled={filtering}
        {...attributes}
        {...listeners}
      >
        ⋮⋮
      </button>

      <button type="button" className="card-body" onClick={() => openCard(cardId)}>
        {labels.length > 0 && (
          <span className="chips">
            {labels.map((l) => (
              <span key={l.id} className="chip" style={{ '--c': l.color } as CSSProperties}>
                {l.name}
              </span>
            ))}
          </span>
        )}
        <span className="card-title">{card.title}</span>
        {(card.dueDate || card.description) && (
          <span className="meta">
            {card.dueDate && status && (
              <span className={`due due-${status}`}>
                {status === 'overdue' ? 'Overdue · ' : status === 'soon' ? 'Due soon · ' : ''}
                {formatDue(card.dueDate)}
              </span>
            )}
            {card.description && <span title="Has a description">≡ Notes</span>}
          </span>
        )}
      </button>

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
