import { useState, useEffect, type ReactNode } from 'react'
import { supabase } from '../supabase-client'
import type { Session, User as SupabaseUser } from '@supabase/supabase-js'
import { AuthContext } from './useAuth'
import type { User } from './useAuth'

function mapSupabaseUser(sbUser: SupabaseUser | null): User | null {
  if (!sbUser?.email) return null
  const name =
    (sbUser.user_metadata?.name as string)?.trim() ||
    sbUser.email.split('@')[0] ||
    'User'
  return {
    name: name.charAt(0).toUpperCase() + name.slice(1),
    email: sbUser.email,
  }
}

export type { User }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [sessionState, setSessionState] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('avatar_url')
      .eq('id', userId)
      .maybeSingle()
    return (data?.avatar_url as string | null) ?? null
  }

  const refreshProfile = async () => {
    const uid = sessionState?.user?.id
    if (!uid) return
    const url = await fetchProfile(uid)
    setAvatarUrl(url)
  }

  useEffect(() => {
    let cancelled = false
    supabase.auth.getSession().then(({ data: { session: currentSession }, error }) => {
      if (cancelled) return
      if (error) console.error('Error fetching session', error)
      const update = async () => {
        if (cancelled) return
        if (error) {
          setSessionState(null)
          setUser(null)
          setAvatarUrl(null)
        } else {
          setSessionState(currentSession)
          setUser(mapSupabaseUser(currentSession?.user ?? null))
          if (currentSession?.user?.id) {
            const url = await fetchProfile(currentSession.user.id)
            if (!cancelled) setAvatarUrl(url)
          } else {
            setAvatarUrl(null)
          }
        }
        setLoading(false)
      }
      update()
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSessionState(newSession)
      setUser(mapSupabaseUser(newSession?.user ?? null))
      if (newSession?.user?.id) {
        fetchProfile(newSession.user.id).then((url) => setAvatarUrl(url))
      } else {
        setAvatarUrl(null)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  const login = async (
    email: string,
    password: string
  ): Promise<{ error: { message: string } | null }> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error ? { message: error.message } : null }
  }

  const signup = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ error: { message: string } | null; needsEmailVerification?: boolean }> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: name.trim() || undefined } },
    })
    if (error) return { error: { message: error.message } }
    const needsEmailVerification =
      data.user != null && !data.session
    return { error: null, needsEmailVerification }
  }

  const logout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        avatarUrl,
        session: sessionState,
        loading,
        refreshProfile,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
