import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'

export interface User {
  name: string
  email: string
}

export interface AuthContextValue {
  user: User | null
  /** Profile avatar URL from public profiles table; null if not loaded or no avatar */
  avatarUrl: string | null
  session: Session | null
  loading: boolean
  /** Refetch profile (e.g. after uploading a new avatar) */
  refreshProfile: () => Promise<void>
  login: (email: string, password: string) => Promise<{ error: { message: string } | null }>
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error: { message: string } | null; needsEmailVerification?: boolean }>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
