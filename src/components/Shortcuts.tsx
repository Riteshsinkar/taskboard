import { useEffect, useRef } from 'react'
import { useUiStore } from '../store/useUiStore'

function ShortcutsDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  const setOpen = useUiStore((s) => s.setShortcutsOpen)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label="Keyboard shortcuts"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="modal-inner">
        <h2 className="modal-heading">Keyboard shortcuts</h2>
        <dl className="shortcut-list">
          <dt><kbd>/</kbd></dt>
          <dd>Jump to the card search</dd>
          <dt><kbd>?</kbd></dt>
          <dd>Open this list</dd>
          <dt><kbd>Esc</kbd></dt>
          <dd>Close a dialog, clear the search, or cancel an edit</dd>
          <dt><kbd>Tab</kbd></dt>
          <dd>Move between controls</dd>
        </dl>
        <p className="shortcut-help">
          <strong>Move cards and lists without a mouse:</strong> Tab to a ⋮⋮ handle, press Space to pick it up,
          use the arrow keys to move it, then Space to drop (Esc cancels).
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={() => ref.current?.close()}>Got it</button>
        </div>
      </div>
    </dialog>
  )
}

// Registers global shortcuts. Ignored while typing in a field or while a dialog is open.
export default function Shortcuts() {
  const open = useUiStore((s) => s.shortcutsOpen)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return

      const ui = useUiStore.getState()
      if (ui.openCardId || ui.shortcutsOpen) return

      if (e.key === '/') {
        const search = document.getElementById('board-search')
        if (search) {
          e.preventDefault()
          search.focus()
        }
      } else if (e.key === '?') {
        e.preventDefault()
        ui.setShortcutsOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return open ? <ShortcutsDialog /> : null
}
