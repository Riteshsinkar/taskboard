import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import { useBoardStore } from './store/useBoardStore'
import { useUiStore } from './store/useUiStore'
import AuthPage from './pages/AuthPage'
import BoardsPage from './pages/BoardsPage'
import BoardPage from './pages/BoardPage'
import Shortcuts from './components/Shortcuts'
import ThemeSelect from './components/ThemeSelect'

function Header() {
  const { user, signOut } = useAuth()
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen)
  return (
    <header className="app-header">
      <Link to="/" className="brand">Taskboard</Link>
      <div className="header-right">
        <ThemeSelect />
        <button
          type="button"
          className="icon-btn help-btn"
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
          onClick={() => setShortcutsOpen(true)}
        >
          ?
        </button>
        {user && (
          <>
            <span className="user-email">{user.email}</span>
            <button type="button" className="btn btn-ghost" onClick={() => void signOut()}>Log out</button>
          </>
        )}
      </div>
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
      <Shortcuts />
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
