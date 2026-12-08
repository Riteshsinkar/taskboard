import type { CSSProperties } from 'react'
import { LABELS } from '../labels'
import { useUiStore } from '../store/useUiStore'

export default function FilterBar() {
  const query = useUiStore((s) => s.query)
  const labelFilter = useUiStore((s) => s.labelFilter)
  const setQuery = useUiStore((s) => s.setQuery)
  const toggleLabel = useUiStore((s) => s.toggleLabel)
  const clearFilters = useUiStore((s) => s.clearFilters)

  const active = query.trim() !== '' || labelFilter.length > 0

  return (
    <div className="filters" role="search">
      <input
        id="board-search"
        type="search"
        className="search"
        placeholder="Search cards"
        aria-label="Search cards"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setQuery('')
            e.currentTarget.blur()
          }
        }}
      />
      <div className="chip-row" role="group" aria-label="Filter by label">
        {LABELS.map((l) => (
          <button
            key={l.id}
            type="button"
            className="chip chip-toggle"
            style={{ '--c': l.color } as CSSProperties}
            aria-pressed={labelFilter.includes(l.id)}
            onClick={() => toggleLabel(l.id)}
          >
            {l.name}
          </button>
        ))}
      </div>
      {active && (
        <>
          <button type="button" className="btn btn-ghost" onClick={clearFilters}>Clear</button>
          <span className="filter-note">Card dragging is paused while filtering</span>
        </>
      )}
    </div>
  )
}
