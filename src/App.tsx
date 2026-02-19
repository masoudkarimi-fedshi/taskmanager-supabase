import './App.css'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { AppHeader } from './components/AppHeader'
import { LoginPage } from './pages/LoginPage'
import { TasksScreen } from './pages/TasksScreen'

function AppContent() {
  const { user } = useAuth()

  if (!user) {
    return <LoginPage />
  }

  return (
    <>
      <AppHeader />
      <main className="app-main">
        <TasksScreen />
      </main>
    </>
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
