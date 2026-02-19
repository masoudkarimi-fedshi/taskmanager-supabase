import './App.css'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './contexts/useAuth'
import { AppHeader } from './components/AppHeader'
import { LoginPage } from './pages/LoginPage'
import { TasksScreen } from './pages/TasksScreen'

function AppContent() {
  const { loading, session } = useAuth()

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner" aria-hidden />
        <p className="auth-loading-text">Loading…</p>
      </div>
    )
  }

  if (!session) {
    return <LoginPage />
  }

  return (
    <div className="app-screen">
      <div className="app-screen-gradient" aria-hidden />
      <AppHeader />
      <main className="app-main">
        <TasksScreen session={session} />
      </main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
