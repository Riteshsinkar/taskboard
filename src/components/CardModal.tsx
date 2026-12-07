import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useBoardStore } from '../store/useBoardStore'
import { useUiStore } from '../store/useUiStore'
import { LABELS, type LabelId } from '../labels'

// Uses the native <dialog>: the browser gives us a focus trap, Esc to close,
// a backdrop and correct screen reader semantics for free.
export default function CardModal({ cardId }: { cardId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOnBackdrop = useRef(false)

  const card = useBoardStore((s) => s.cards[cardId])
  const updateCard = useBoardStore((s) => s.updateCard)
  const deleteCard = useBoardStore((s) => s.deleteCard)
  const closeCard = useUiStore((s) => s.closeCard)

  // The title keeps a local draft because an empty title must never reach the store.
  const [title, setTitle] = useState(card?.title ?? '')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  if (!card) return null

  const labels = card.labels ?? []
  const toggleLabel = (id: LabelId) =>
    updateCard(cardId, { labels: labels.includes(id) ? labels.filter((l) => l !== id) : [...labels, id] })

  const handleDelete = () => {
    const listId = Object.values(useBoardStore.getState().lists).find((l) => l.cardIds.includes(cardId))?.id
    closeCard()
    if (listId) deleteCard(listId, cardId)
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-label="Card details"
      onClose={closeCard}
      onMouseDown={(e) => {
        pressedOnBackdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        // Close only when the press AND release both happened on the backdrop,
        // so selecting text and releasing outside the box doesn't close it.
        if (pressedOnBackdrop.current && e.target === e.currentTarget) dialogRef.current?.close()
      }}
    >
      <div className="modal-inner">
        <input
          className="modal-title"
          value={title}
          aria-label="Card title"
          onChange={(e) => {
            setTitle(e.target.value)
            if (e.target.value.trim()) updateCard(cardId, { title: e.target.value.trim() })
          }}
          onBlur={() => !title.trim() && setTitle(card.title)}
        />

        <div className="field">
          <span className="field-label" id="labels-heading">Labels</span>
          <div className="chip-row" role="group" aria-labelledby="labels-heading">
            {LABELS.map((l) => (
              <button
                key={l.id}
                type="button"
                className="chip chip-toggle"
                style={{ '--c': l.color } as CSSProperties}
                aria-pressed={labels.includes(l.id)}
                onClick={() => toggleLabel(l.id)}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="due-date">Due date</label>
          <div className="due-row">
            <input
              id="due-date"
              type="date"
              value={card.dueDate ?? ''}
              onChange={(e) => updateCard(cardId, { dueDate: e.target.value || undefined })}
            />
            {card.dueDate && (
              <button type="button" className="btn btn-ghost" onClick={() => updateCard(cardId, { dueDate: undefined })}>
                Clear date
              </button>
            )}
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={6}
            placeholder="Add more detail, links or acceptance criteria..."
            value={card.description ?? ''}
            onChange={(e) => updateCard(cardId, { description: e.target.value })}
          />
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete card</button>
          <span className="autosave">Changes save automatically</span>
          <button type="button" className="btn btn-primary" onClick={() => dialogRef.current?.close()}>Done</button>
        </div>
      </div>
    </dialog>
  )
}
