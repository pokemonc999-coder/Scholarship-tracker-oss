import { useEffect, useState } from 'react'

export type AppRoute = 'tracker' | 'essays' | 'data'

function readRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (hash === 'essays' || hash === 'data') return hash
  return 'tracker'
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window === 'undefined' ? 'tracker' : readRoute(),
  )

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHashChange)
    if (!window.location.hash) {
      window.location.hash = '#/tracker'
    }
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (next: AppRoute) => {
    window.location.hash = `#/${next}`
  }

  return { route, navigate }
}
