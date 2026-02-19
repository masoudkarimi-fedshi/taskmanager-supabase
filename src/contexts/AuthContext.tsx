import { createContext, useContext, useState, type ReactNode } from 'react'

export interface User {
  name: string
  email: string
}

interface AuthContextValue {
  user: User | null
  login: (email: string, password: string) => void
  signup: (name: string, email: string, password: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const login = (email: string, _password: string) => {
    // Fake login: use email local part as name for demo
    const name = email.split('@')[0] || 'User'
    setUser({ name: name.charAt(0).toUpperCase() + name.slice(1), email })
  }

  const signup = (name: string, email: string, _password: string) => {
    const displayName = name.trim() || email.split('@')[0] || 'User'
    setUser({
      name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
      email,
    })
  }

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
