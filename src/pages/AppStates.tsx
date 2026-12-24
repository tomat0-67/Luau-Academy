import { EmptyState, PageHeader } from './PageParts'

export function NotFoundPage({ navigate }: { navigate: (to: string) => void }) {
  return <div className="content-page"><PageHeader eyebrow="NAVIGATION" title="Page introuvable" description="Cette adresse ne correspond à aucune page de l’application." /><EmptyState icon="code" title="Vérifie l’adresse" detail="La page demandée n’existe pas ou n’est plus disponible." action="Retour au dashboard" onAction={() => navigate('/')} /></div>
}

export function RouteErrorPage({ navigate }: { navigate: (to: string) => void }) {
  return <div className="content-page"><PageHeader eyebrow="ERREUR" title="Cette page n’a pas pu s’ouvrir" description="Une erreur est survenue pendant l’affichage de cette page." /><EmptyState icon="close" title="Contenu indisponible" detail="Tu peux réessayer en ouvrant la page depuis la navigation, ou revenir au dashboard." action="Retour au dashboard" onAction={() => navigate('/')} /></div>
}

export function LoadingState({ label = 'Chargement du contenu…' }: { label?: string }) {
  return <div className="loading-state" role="status" aria-live="polite"><span className="loading-spinner" aria-hidden="true" /><span>{label}</span></div>
}
