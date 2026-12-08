import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import { useBoardStore } from './store/useBoardStore'
import AuthPage from './pages/AuthPage'
import BoardsPage from './pages/BoardsPage'
import BoardPage from './pages/BoardPage'

function Header() {
  const { user, signOut } = useAuth()
  return (
    <header className="app-header">
      <Link to="/" className="brand">Taskboard</Link>
      {user && (
        <div className="header-right">
          <span className="user-email">{user.email}</span>
          <button type="button" className="btn btn-ghost" onClick={() => void signOut()}>Log out</button>
        </div>
      )}
    </header>
  )
}

// Shown when a save fails. The store has already re-synced from the database.
function ErrorBanner() {
  const status = useBoardStore((s) => s.status)
  const error = useBoardStore((s) => s.error)
  const clearError = useBoardStore((s) => s.clearError)
  if (!error || status !== 'ready') return null
  return (
    <div className="banner" role="alert">
      <span>Could not save your last change ({error}). Your boards were reloaded.</span>
      <button type="button" className="btn btn-ghost" onClick={clearError}>Dismiss</button>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <ErrorBanner />
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<BoardsPage />} />
          <Route path="/boards/:boardId" element={<BoardPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
