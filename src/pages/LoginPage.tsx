import { useState } from 'react'
import { useAuth } from '../contexts/useAuth'
import { AppLogo } from '../components/AppLogo'

type Mode = 'login' | 'signup'

export function LoginPage() {
  const { login, signup } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [signupSuccess, setSignupSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSignupSuccess(false)
    setSubmitting(true)
    try {
      if (mode === 'login') {
        const { error: err } = await login(email, password)
        if (err) setError(err.message)
      } else {
        const { error: err, needsEmailVerification } = await signup(
          name,
          email,
          password
        )
        if (err) {
          setError(err.message)
        } else if (needsEmailVerification) {
          setSignupSuccess(true)
        }
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (signupSuccess) {
    return (
      <div className="auth-page">
        <div className="auth-gradient" aria-hidden />
        <div className="auth-card auth-message-card">
          <header className="auth-card-header">
            <AppLogo variant="large" />
            <h1 className="auth-title">Check your email</h1>
          </header>
          <p className="auth-subtitle auth-message-body">
            Go to your email and verify your sign up. Then you can sign in.
          </p>
          <button
            type="button"
            className="auth-submit"
            onClick={() => {
              setSignupSuccess(false)
              setMode('login')
            }}
          >
            Back to login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-gradient" aria-hidden />
      <div className="auth-card">
        <header className="auth-card-header">
          <AppLogo variant="large" />
          <h1 className="auth-title">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Sign in to continue to your tasks'
              : 'Sign up with your email and password'}
          </p>
        </header>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'signup' ? 'auth-tab-active' : ''}`}
            onClick={() => setMode('signup')}
          >
            Sign up
          </button>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="auth-input"
              aria-label="Your name"
              autoComplete="name"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
            aria-label="Email"
            autoComplete="email"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="auth-input"
            aria-label="Password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
          />
          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting
              ? mode === 'login'
                ? 'Signing in…'
                : 'Signing up…'
              : mode === 'login'
                ? 'Sign in'
                : 'Sign up'}
          </button>
        </form>
      </div>
    </div>
  )
}
