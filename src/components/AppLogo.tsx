interface AppLogoProps {
  /** 'full' for login (icon + text), 'compact' for header, 'large' for login hero */
  variant?: 'full' | 'compact' | 'large'
  /** Optional class for the wrapper */
  className?: string
}

export function AppLogo({ variant = 'full', className = '' }: AppLogoProps) {
  const isCompact = variant === 'compact'
  const isLarge = variant === 'large'
  const size = isCompact ? 28 : isLarge ? 56 : 40

  return (
    <div className={`app-logo app-logo--${variant} ${className}`.trim()} aria-hidden>
      <svg
        className="app-logo-icon"
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill="url(#app-logo-gradient)"
        />
        <path
          d="M12 20.5l5 5 11-12"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient
            id="app-logo-gradient"
            x1="0"
            y1="0"
            x2="40"
            y2="40"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#6366f1" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>
      <span className="app-logo-text">Task Manager</span>
    </div>
  )
}
