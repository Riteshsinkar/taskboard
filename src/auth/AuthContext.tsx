import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { useBoardStore } from '../store/useBoardStore'

interface AuthValue {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Restore the saved session on load, then follow login/logout/token refresh.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // Load this user's data on login; wipe it on logout so the next
  // person on this browser never sees it. Keyed on the id, so token
  // refreshes don't trigger a reload.
  const userId = user?.id
  useEffect(() => {
    if (userId) void useBoardStore.getState().loadAll()
    else useBoardStore.getState().reset()
  }, [userId])

  const signOut = async () => {
    await useBoardStore.getState().flushPending() // don't lose an edit made a moment ago
    await supabase.auth.signOut()
  }

  return <AuthContext.Provider value={{ user, loading, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
