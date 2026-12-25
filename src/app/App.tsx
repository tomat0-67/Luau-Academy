import { useViewport } from './useViewport'
import { StorageBanner } from '../storage/StorageBanner'
import { localStore } from '../storage/local'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Button, Dropdown, Icon, Modal, Toast, Tooltip, type IconName } from '../components/ui'
import { readProfileName } from '../progression/profile'
import { useAppRouter, type AppRoute } from './router'
import { RouteErrorBoundary } from './RouteErrorBoundary'
import { LoadingState, NotFoundPage, RouteErrorPage } from '../pages/AppStates'
import { SettingsPanel } from '../pages/SettingsPanel'
import { exerciseBank } from '../exercises/bank'
import { useLearningClock } from '../progression/useLearningClock'
import { getLuauRunner } from '../exercises/luauRunner'

const DashboardPage = lazy(() => import('../pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const CatalogPage = lazy(() => import('../pages/CatalogPage').then((module) => ({ default: module.CatalogPage })))
const CoursePage = lazy(() => import('../pages/CoursePage').then((module) => ({ default: module.CoursePage })))
const LessonPage = lazy(() => import('../pages/LessonPage').then((module) => ({ default: module.LessonPage })))
const ExercisesPage = lazy(() => import('../pages/ExerciseEnginePages').then((module) => ({ default: module.ExerciseBankPage })))
const ExerciseEnginePage = lazy(() => import('../pages/ExerciseEnginePages').then((module) => ({ default: module.ExerciseEnginePage })))
const ExerciseDetailPage = lazy(() => import('../pages/ExercisesPage').then((module) => ({ default: module.ExerciseDetailPage })))
const PlaygroundPage = lazy(() => import('../pages/PlaceholderPages').then((module) => ({ default: module.PlaygroundPage })))
const ProjectPage = lazy(() => import('../pages/ProjectsPage').then((module) => ({ default: module.ProjectPage })))
const ProjectsPage = lazy(() => import('../pages/PlaceholderPages').then((module) => ({ default: module.ProjectsPage })))
const AchievementsPage = lazy(() => import('../pages/AchievementsPage').then((module) => ({ default: module.AchievementsPage })))
const ProfilePage = lazy(() => import('../pages/ProfilePage').then((module) => ({ default: module.ProfilePage })))
const SettingsPage = lazy(() => import('../pages/SettingsPage').then((module) => ({ default: module.SettingsPage })))

type Theme = 'dark' | 'light'
type NavItem = { label: string; path: string; icon: IconName; pages: AppRoute['page'][] }
const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: 'dashboard', pages: ['dashboard'] },
  { label: 'Cours', path: '/courses', icon: 'book', pages: ['catalog', 'course', 'lesson'] },
  { label: 'Exercices', path: '/exercises', icon: 'exercise', pages: ['exercises', 'exercise'] },
  { label: 'Playground', path: '/playground', icon: 'code', pages: ['playground'] },
  { label: 'Projets', path: '/projects', icon: 'projects', pages: ['projects', 'project'] },
  { label: 'Succès', path: '/achievements', icon: 'trophy', pages: ['achievements'] },
  { label: 'Profil', path: '/profile', icon: 'profile', pages: ['profile'] },
]
const mobilePrimaryIds = new Set(['Dashboard', 'Cours', 'Exercices', 'Projets'])
const mobileItems = navItems.filter((item) => mobilePrimaryIds.has(item.label))
const moreItems = navItems.filter((item) => !mobilePrimaryIds.has(item.label))
const routeTitles: Record<AppRoute['page'], string> = {
  dashboard: 'Dashboard', catalog: 'Catalogue des cours', course: 'Détail du cours', lesson: 'Leçon', exercises: 'Exercices', exercise: 'Exercice', playground: 'Playground', projects: 'Projets', project: 'Projet', achievements: 'Succès', profile: 'Profil', settings: 'Paramètres', 'not-found': 'Page introuvable',
}

function readPreference(key: string, fallback: string) {
  try { return localStore.getItem(key) ?? fallback } catch { return fallback }
}

function isActive(route: AppRoute, item: NavItem) {
  return item.pages.includes(route.page)
}

function RouteView({ route, navigate, displayName, onDisplayNameChange, theme, onThemeChange, reducedMotion, onReducedMotionChange }: {
  route: AppRoute; navigate: (to: string) => void; displayName: string; onDisplayNameChange: (name: string) => void; theme: Theme; onThemeChange: (theme: Theme) => void; reducedMotion: boolean; onReducedMotionChange: (value: boolean) => void
}) {
  switch (route.page) {
    case 'dashboard': return <DashboardPage displayName={displayName} navigate={navigate} />
    case 'catalog': return <CatalogPage navigate={navigate} />
    case 'course': return <CoursePage courseId={route.courseId} navigate={navigate} />
    case 'lesson': return <LessonPage lessonId={route.lessonId} navigate={navigate} />
    case 'exercises': return <ExercisesPage navigate={navigate} />
    case 'exercise': return exerciseBank.some((exercise) => exercise.id === route.lessonId)
      ? <ExerciseEnginePage key={route.lessonId} exerciseId={route.lessonId} navigate={navigate} runner={getLuauRunner()} />
      : <ExerciseDetailPage lessonId={route.lessonId} navigate={navigate} />
    case 'playground': return <PlaygroundPage />
    case 'projects': return <ProjectsPage navigate={navigate} />
    case 'project': return <ProjectPage projectId={route.projectId} navigate={navigate} />
    case 'achievements': return <AchievementsPage />
    case 'profile': return <ProfilePage displayName={displayName} onDisplayNameChange={onDisplayNameChange} />
    case 'settings': return <SettingsPage theme={theme} onThemeChange={onThemeChange} reducedMotion={reducedMotion} onReducedMotionChange={onReducedMotionChange} />
    case 'not-found': return <NotFoundPage navigate={navigate} />
  }
}

export default function App() {
  useViewport()
  const { route, navigate } = useAppRouter()
  useLearningClock(['lesson', 'exercise', 'playground', 'projects', 'project'].includes(route.page))
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [theme, setThemeState] = useState<Theme>(() => readPreference('luau-academy.theme', 'dark') === 'light' ? 'light' : 'dark')
  const [reducedMotion, setReducedMotionState] = useState(() => readPreference('luau-academy.reduced-motion', 'false') === 'true')
  const [displayName, setDisplayName] = useState(readProfileName)
  const [toastMessage, setToastMessage] = useState('')
  const routeKey = `${window.location.pathname}${window.location.search}`

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.reducedMotion = String(reducedMotion)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0c10' : '#f4f5f9')
  }, [theme, reducedMotion])

  const changeTheme = useCallback((value: Theme) => {
    setThemeState(value)
    try { localStore.setItem('luau-academy.theme', value) } catch { /* The selected theme stays active for this session. */ }
    setToastMessage(value === 'dark' ? 'Thème sombre activé' : 'Thème clair activé')
  }, [])
  const changeReducedMotion = useCallback((value: boolean) => {
    setReducedMotionState(value)
    try { localStore.setItem('luau-academy.reduced-motion', String(value)) } catch { /* The preference stays active for this session. */ }
    setToastMessage(value ? 'Animations réduites' : 'Animations réactivées')
  }, [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])
  const dismissToast = useCallback(() => setToastMessage(''), [])
  const go = useCallback((path: string) => { navigate(path); setMobileMenuOpen(false) }, [navigate])
  const menuItems = [
    { label: 'Profil local', onSelect: () => go('/profile') },
    { label: 'Paramètres', onSelect: () => go('/settings') },
  ]

  return <div className="app-shell" data-theme={theme} data-reduced-motion={reducedMotion}>
    <aside className="sidebar" aria-label="Navigation principale">
      <a className="brand" href="/" onClick={(event) => { event.preventDefault(); go('/') }}><span className="brand-mark"><span>L</span><i /></span><span className="brand-copy"><strong>Luau Academy</strong><small>APPRENDRE EN CONSTRUISANT</small></span></a>
      <div className="sidebar-label">ESPACE DE TRAVAIL</div>
      <nav className="side-nav" aria-label="Sections">{navItems.map((item) => <Button key={item.path} variant="ghost" className={`nav-item ${isActive(route, item) ? 'is-active' : ''}`} aria-current={isActive(route, item) ? 'page' : undefined} onClick={() => go(item.path)}><Icon name={item.icon} /><span>{item.label}</span>{isActive(route, item) && <span className="nav-active-dot" />}</Button>)}</nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-tip"><div className="tip-mark"><Icon name="spark" size={16} /></div><strong>Roblox Studio</strong><p>Les exemples du cours sont à essayer dans Studio. Luau Academy ne les exécute pas encore.</p></div>
      <Button className={`settings-nav ${route.page === 'settings' ? 'is-active' : ''}`} variant="ghost" onClick={() => go('/settings')} aria-current={route.page === 'settings' ? 'page' : undefined}><Icon name="settings" /><span>Paramètres</span></Button>
      <div className="sidebar-footer"><span className="online-dot" /> Contenu du cours disponible hors ligne</div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="breadcrumbs"><button type="button" onClick={() => go('/')} className="breadcrumb-home">Luau Academy</button><Icon name="chevron" size={14} className="crumb-chevron" /><strong>{routeTitles[route.page]}</strong></div><div className="topbar-actions"><Tooltip label="Préférences rapides"><Button className="icon-button top-settings" aria-label="Ouvrir les préférences rapides" size="icon" variant="ghost" onClick={() => setSettingsOpen(true)}><Icon name="settings" /></Button></Tooltip><Dropdown label={displayName} items={menuItems} /></div></header>
      <StorageBanner />
      <div className="page-content" key={routeKey}><RouteErrorBoundary key={routeKey} fallback={<RouteErrorPage navigate={go} />}><Suspense fallback={<LoadingState />}><RouteView route={route} navigate={go} displayName={displayName} onDisplayNameChange={setDisplayName} theme={theme} onThemeChange={changeTheme} reducedMotion={reducedMotion} onReducedMotionChange={changeReducedMotion} /></Suspense></RouteErrorBoundary></div>
    </main>

    <nav className="mobile-nav" aria-label="Navigation mobile">
      {mobileItems.map((item) => <Button key={item.path} variant="ghost" className={`mobile-nav-item ${isActive(route, item) ? 'is-active' : ''}`} aria-current={isActive(route, item) ? 'page' : undefined} onClick={() => go(item.path)}><Icon name={item.icon} size={19} /><span>{item.label}</span></Button>)}
      <div className="mobile-more"><Button className={`mobile-nav-item ${mobileMenuOpen ? 'is-active' : ''}`} size="md" variant="ghost" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((value) => !value)}><Icon name="dots" size={19} /><span>Plus</span></Button>{mobileMenuOpen && <div className="mobile-more-menu" role="menu"><div className="mobile-more-heading">Autres pages</div>{moreItems.map((item) => <button key={item.path} className="mobile-more-action" type="button" role="menuitem" onClick={() => go(item.path)}><Icon name={item.icon} size={17} />{item.label}</button>)}<button className="mobile-more-action" type="button" role="menuitem" onClick={() => go('/settings')}><Icon name="settings" size={17} />Paramètres</button></div>}</div>
    </nav>

    <Modal open={settingsOpen} onClose={closeSettings} title="Préférences rapides" description="Thème et confort de lecture."><SettingsPanel theme={theme} onThemeChange={changeTheme} reducedMotion={reducedMotion} onReducedMotionChange={changeReducedMotion} /></Modal>
    {toastMessage && <Toast message={toastMessage} onDismiss={dismissToast} />}
  </div>
}
