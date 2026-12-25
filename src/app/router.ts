import { useCallback, useSyncExternalStore } from 'react'

export type AppRoute =
  | { page: 'dashboard' }
  | { page: 'catalog' }
  | { page: 'course'; courseId: string }
  | { page: 'lesson'; lessonId: string }
  | { page: 'exercises' }
  | { page: 'exercise'; lessonId: string }
  | { page: 'playground' }
  | { page: 'projects' }
  | { page: 'project'; projectId: string }
  | { page: 'achievements' }
  | { page: 'profile' }
  | { page: 'settings' }
  | { page: 'not-found' }

function getLocation() {
  return `${window.location.pathname}${window.location.search}`
}

function subscribe(callback: () => void) {
  window.addEventListener('popstate', callback)
  return () => window.removeEventListener('popstate', callback)
}

export function parseRoute(pathname: string): AppRoute {
  const path = pathname === '/index.html' ? '/' : pathname.replace(/\/$/, '') || '/'
  if (path === '/') return { page: 'dashboard' }
  if (path === '/courses') return { page: 'catalog' }
  if (path === '/exercises') return { page: 'exercises' }
  if (path === '/playground') return { page: 'playground' }
  if (path === '/projects') return { page: 'projects' }
  if (path === '/achievements') return { page: 'achievements' }
  if (path === '/profile') return { page: 'profile' }
  if (path === '/settings') return { page: 'settings' }

  const segments = path.split('/').filter(Boolean)
  if (segments.length === 2 && segments[0] === 'projects') return { page: 'project', projectId: safeDecode(segments[1]) }
  if (segments.length === 2 && segments[0] === 'courses') return { page: 'course', courseId: safeDecode(segments[1]) }
  if (segments.length === 2 && segments[0] === 'lessons') return { page: 'lesson', lessonId: safeDecode(segments[1]) }
  if (segments.length === 2 && segments[0] === 'exercises') return { page: 'exercise', lessonId: safeDecode(segments[1]) }
  return { page: 'not-found' }
}

function safeDecode(value: string) {
  try { return decodeURIComponent(value) } catch { return '' }
}

export function useAppRouter() {
  const location = useSyncExternalStore(subscribe, getLocation, () => '/')
  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    if (options?.replace) window.history.replaceState(null, '', to)
    else window.history.pushState(null, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])
  return { route: parseRoute(location.split('?')[0] || '/'), navigate }
}
