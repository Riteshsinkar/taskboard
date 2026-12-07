import { useState, type FormEvent } from 'react'

interface Props {
  triggerLabel: string
  placeholder: string
  submitLabel: string
  onAdd: (title: string) => void
}

export default function AddForm({ triggerLabel, placeholder, submitLabel, onAdd }: Props) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')

  const close = () => {
    setTitle('')
    setOpen(false)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = title.trim()
    if (!value) return
    onAdd(value)
    setTitle('') // stay open so several items can be added in a row
  }

  if (!open) {
    return (
      <button type="button" className="add-trigger" onClick={() => setOpen(true)}>
        + {triggerLabel}
      </button>
    )
  }

  return (
    <form className="add-form" onSubmit={submit}>
      <input
        autoFocus
        value={title}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && close()}
      />
      <div className="add-actions">
        <button type="submit" className="btn btn-primary">{submitLabel}</button>
        <button type="button" className="btn btn-ghost" onClick={close}>Cancel</button>
      </div>
    </form>
  )
}
