import type { AppRoute } from '../hooks/useHashRoute'
import type { ThemePreference } from '../types'

interface HeaderProps {
  route: AppRoute
  theme: ThemePreference
  onNavigate: (route: AppRoute) => void
  onToggleTheme: () => void
}

const NAV: { id: AppRoute; label: string }[] = [
  { id: 'tracker', label: 'Tracker' },
  { id: 'essays', label: 'Essay Bank' },
  { id: 'data', label: 'Data' },
]

export function Header({ route, theme, onNavigate, onToggleTheme }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          ST
        </span>
        <div>
          <p className="brand-kicker">Local workspace</p>
          <h1>Scholarship Tracker</h1>
        </div>
      </div>
      <nav className="app-nav" aria-label="Primary">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={route === item.id ? 'nav-link active' : 'nav-link'}
            aria-current={route === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <button
        type="button"
        className="btn ghost theme-toggle"
        onClick={onToggleTheme}
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      >
        {theme === 'light' ? 'Dark mode' : 'Light mode'}
      </button>
    </header>
  )
}
