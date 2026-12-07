import { useRef, useState } from 'react'

interface Props {
  value: string
  onSave: (next: string) => void
  className?: string
}

// Click to edit. Enter or blur saves, Escape cancels.
export default function EditableTitle({ value, onSave, className = '' }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const cancelled = useRef(false)

  if (!editing) {
    return (
      <button
        type="button"
        className={`title-btn ${className}`}
        onClick={() => {
          cancelled.current = false
          setDraft(value)
          setEditing(true)
        }}
      >
        {value}
      </button>
    )
  }

  const commit = () => {
    const next = draft.trim()
    if (!cancelled.current && next && next !== value) onSave(next)
    setEditing(false)
  }

  return (
    <input
      autoFocus
      className={`title-input ${className}`}
      value={draft}
      aria-label="Edit title"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit()
        if (e.key === 'Escape') {
          cancelled.current = true
          setEditing(false)
        }
      }}
    />
  )
}
