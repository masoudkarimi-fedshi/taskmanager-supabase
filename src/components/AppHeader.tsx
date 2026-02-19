import { useRef, useState, useEffect } from 'react'
import { useAuth } from '../contexts/useAuth'
import { AppLogo } from './AppLogo'
import { ProfilePictureDialog } from './ProfilePictureDialog'

export function AppHeader() {
  const { user, avatarUrl, session, refreshProfile, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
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

  const handleProfilePictureSuccess = () => {
    refreshProfile()
    setOpen(false)
  }

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <AppLogo variant="compact" className="app-header-logo" />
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
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                className="app-header-avatar-img"
              />
            ) : (
              initial
            )}
          </button>
          {open && (
            <div className="app-header-dropdown">
              <div className="app-header-dropdown-email">{user?.email}</div>
              <button
                type="button"
                className="app-header-dropdown-item"
                onClick={() => {
                  setProfileDialogOpen(true)
                  setOpen(false)
                }}
              >
                Update profile picture
              </button>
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

      <ProfilePictureDialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
        userId={session?.user?.id ?? ''}
        onSuccess={handleProfilePictureSuccess}
      />
    </header>
  )
}
