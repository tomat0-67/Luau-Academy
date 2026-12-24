import { useState } from 'react'
import { Badge, Button, Card, CodeBlock, Icon } from '../components/ui'
import { tutorialCourse } from '../learning/course'
import { EmptyState, PageHeader } from './PageParts'

export function ExercisesPage({ navigate }: { navigate: (to: string) => void }) {
  return <div className="content-page">
    <PageHeader eyebrow="S’ENTRAÎNER" title="Exercices" description="Les exercices suivent le parcours de cours. Chaque correction est une proposition à comprendre et à tester." aside={<Badge tone="blue">{tutorialCourse.lessons.length} exercices</Badge>} />
    <div className="exercise-list">{tutorialCourse.lessons.map((lesson, index) => <Card as="article" className="exercise-row" key={lesson.id}><span className="exercise-number">{String(index + 1).padStart(2, '0')}</span><div><span className="eyebrow">APRÈS : {lesson.title.toLocaleUpperCase('fr')}</span><h2>Exercice {index + 1}</h2><p>{lesson.exercise.prompt}</p></div><Button size="sm" onClick={() => navigate(`/exercises/${lesson.id}`)}>Ouvrir<Icon name="arrow" size={15} /></Button></Card>)}</div>
  </div>
}

export function ExerciseDetailPage({ lessonId, navigate }: { lessonId: string; navigate: (to: string) => void }) {
  const lesson = tutorialCourse.lessons.find((item) => item.id === lessonId)
  const [showSolution, setShowSolution] = useState(false)
  if (!lesson) return <div className="content-page"><EmptyState icon="exercise" title="Exercice introuvable" detail="Aucun exercice ne correspond à cette adresse." action="Voir les exercices" onAction={() => navigate('/exercises')} /></div>
  return <div className="content-page">
    <div className="back-link-row"><Button variant="ghost" size="sm" onClick={() => navigate('/exercises')}><span aria-hidden="true">←</span> Exercices</Button></div>
    <PageHeader eyebrow="EXERCICE GUIDÉ" title={lesson.title} description="Lis l’énoncé avant d’ouvrir la proposition de correction." aside={<Badge tone="violet">Exercice</Badge>} />
    <Card className="exercise-detail-card"><span className="eyebrow">ÉNONCÉ</span><p className="exercise-prompt">{lesson.exercise.prompt}</p><div className="exercise-detail-actions"><Button variant="secondary" aria-expanded={showSolution} onClick={() => setShowSolution((value) => !value)}>{showSolution ? 'Masquer la proposition' : 'Afficher une proposition'}</Button><Button variant="ghost" onClick={() => navigate(`/lessons/${lesson.id}`)}>Revoir la leçon<Icon name="arrow" size={15} /></Button></div>{showSolution && <section className="exercise-solution"><div><Badge tone="green">PROPOSITION DE CORRECTION</Badge><p>Cette solution est un exemple possible. Lis chaque ligne et essaie de l’adapter.</p></div><CodeBlock code={lesson.exercise.solution} label="Luau · exemple" /></section>}</Card>
  </div>
}
