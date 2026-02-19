import { useRef, useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

export function AppHeader() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const initial = user?.name?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <span className="app-header-title">Task Manager</span>
        <div className="app-header-user" ref={ref}>
          <span className="app-header-username">{user?.name}</span>
          <button
            type="button"
            className="app-header-avatar"
            onClick={() => setOpen((o) => !o)}
            aria-label="Profile menu"
            aria-expanded={open}
            aria-haspopup="true"
          >
            {initial}
          </button>
          {open && (
            <div className="app-header-dropdown">
              <div className="app-header-dropdown-email">{user?.email}</div>
              <button
                type="button"
                className="app-header-dropdown-item app-header-dropdown-logout"
                onClick={() => {
                  logout()
                  setOpen(false)
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
