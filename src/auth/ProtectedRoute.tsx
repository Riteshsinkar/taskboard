import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { useBoardStore } from '../store/useBoardStore'

function Message({ children }: { children: React.ReactNode }) {
  return (
    <main className="page">
      <p className="empty">{children}</p>
    </main>
  )
}

// Guards every page inside it: must be logged in AND the data must be loaded.
export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const status = useBoardStore((s) => s.status)
  const error = useBoardStore((s) => s.error)
  const loadAll = useBoardStore((s) => s.loadAll)
  const location = useLocation()

  if (loading) return <Message>Loading...</Message>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  if (status === 'error') {
    return (
      <main className="page">
        <p className="empty">Could not load your boards: {error}</p>
        <button type="button" className="btn btn-primary" onClick={() => void loadAll()}>
          Try again
        </button>
      </main>
    )
  }
  if (status !== 'ready') return <Message>Loading your boards...</Message>

  return <Outlet />
}
