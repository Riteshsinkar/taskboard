import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthContext'

export default function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { user } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Already logged in (or just logged in): go where the user was heading.
  if (user) return <Navigate to={from} replace />

  const isLogin = mode === 'login'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setBusy(true)

    const credentials = { email: email.trim(), password }
    const { data, error } = isLogin
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp(credentials)

    setBusy(false)
    if (error) return setError(error.message)
    // With email confirmation turned on there is no session until the link is clicked.
    if (!isLogin && !data.session) setNotice('Check your email to confirm your account, then log in.')
  }

  return (
    <main className="page auth">
      <h1 className="page-title">{isLogin ? 'Log in' : 'Create your account'}</h1>

      <form className="auth-form" onSubmit={submit}>
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            minLength={6}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="form-notice" role="status">{notice}</p>}

        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Please wait...' : isLogin ? 'Log in' : 'Sign up'}
        </button>
      </form>

      <p className="auth-switch">
        {isLogin ? (
          <>New here? <Link to="/signup">Create an account</Link></>
        ) : (
          <>Already have an account? <Link to="/login">Log in</Link></>
        )}
      </p>
    </main>
  )
}
