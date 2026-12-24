import { useState } from 'react'
import { Badge, Button, Card, Field, Icon, ProgressBar } from '../components/ui'
import { readCompletedLessonIds } from '../learning/progress'
import { tutorialCourse } from '../learning/course'
import { EmptyState, PageHeader } from './PageParts'

export function CatalogPage({ navigate }: { navigate: (to: string) => void }) {
  const [query, setQuery] = useState('')
  const matches = `${tutorialCourse.title} ${tutorialCourse.description} ${tutorialCourse.level}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))
  const completedCount = readCompletedLessonIds().length
  const percentage = Math.round((completedCount / tutorialCourse.lessons.length) * 100)

  return <div className="content-page">
    <PageHeader eyebrow="APPRENDRE" title="Catalogue des cours" description="Les parcours actuellement disponibles dans l’application." aside={<Badge tone="blue">1 cours</Badge>} />
    <Field id="course-search" label="Rechercher un cours" type="search" placeholder="Titre, niveau…" value={query} onChange={(event) => setQuery(event.target.value)} className="catalog-search" />
    {matches ? <Card className="catalog-course-card"><div className="catalog-course-top"><span className="course-symbol"><Icon name="code" /></span><div className="course-meta"><Badge tone="blue">{tutorialCourse.level}</Badge><span><Icon name="clock" size={14} /> {tutorialCourse.estimatedMinutes} min</span></div></div><h2>{tutorialCourse.title}</h2><p>{tutorialCourse.description}</p><div className="catalog-course-progress"><div className="progress-summary"><span>{completedCount}/{tutorialCourse.lessons.length} leçons terminées</span><strong>{percentage}%</strong></div><ProgressBar label={`Progression du cours : ${percentage}%`} value={percentage} /></div><div className="catalog-card-footer"><span><Icon name="book" size={15} /> {tutorialCourse.lessons.length} leçons</span><Button variant="primary" onClick={() => navigate(`/courses/${tutorialCourse.id}`)}>Voir le cours<Icon name="arrow" size={16} /></Button></div></Card> : <EmptyState icon="book" title="Aucun cours trouvé" detail="Essaie un autre titre ou un autre niveau." />}
    <p className="catalog-footnote">Le catalogue contient actuellement le parcours Luau fondamental. D’autres cours seront ajoutés avec leur contenu.</p>
  </div>
}
