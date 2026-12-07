import { Link, useNavigate } from 'react-router-dom'
import { useBoardStore } from '../store/useBoardStore'
import AddForm from '../components/AddForm'

export default function BoardsPage() {
  const boards = useBoardStore((s) => s.boards)
  const addBoard = useBoardStore((s) => s.addBoard)
  const deleteBoard = useBoardStore((s) => s.deleteBoard)
  const navigate = useNavigate()

  // Derive the sorted array here, never inside the selector
  // (a selector returning a new array each time causes re-render loops).
  const list = Object.values(boards).sort((a, b) => b.createdAt - a.createdAt)

  return (
    <main className="page">
      <h1 className="page-title">Your boards</h1>

      {list.length === 0 && (
        <p className="empty">No boards yet. Create your first one to start planning.</p>
      )}

      <ul className="board-grid">
        {list.map((b) => (
          <li key={b.id} className="board-tile">
            <Link to={`/boards/${b.id}`} className="board-link">
              <strong>{b.title}</strong>
              <span>{b.listIds.length} list{b.listIds.length === 1 ? '' : 's'}</span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Delete board ${b.title}`}
              onClick={() => window.confirm(`Delete "${b.title}"?`) && deleteBoard(b.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <div className="new-board">
        <AddForm
          triggerLabel="New board"
          placeholder="Board name"
          submitLabel="Create board"
          onAdd={(t) => navigate(`/boards/${addBoard(t)}`)}
        />
      </div>
    </main>
  )
}
