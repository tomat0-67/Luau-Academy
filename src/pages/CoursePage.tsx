import { Badge, Button, Card, Icon, ProgressBar } from '../components/ui'
import { getNextLessonId, readCompletedLessonIds } from '../learning/progress'
import { tutorialCourse } from '../learning/course'
import { EmptyState, PageHeader } from './PageParts'

export function CoursePage({ courseId, navigate }: { courseId: string; navigate: (to: string) => void }) {
  if (courseId !== tutorialCourse.id) return <div className="content-page"><EmptyState icon="book" title="Cours introuvable" detail="Ce cours n’existe pas dans le catalogue disponible." action="Retour au catalogue" onAction={() => navigate('/courses')} /></div>
  const completed = readCompletedLessonIds()
  const nextLessonId = getNextLessonId()
  const progress = Math.round((completed.length / tutorialCourse.lessons.length) * 100)

  return <div className="content-page">
    <div className="back-link-row"><Button variant="ghost" size="sm" onClick={() => navigate('/courses')}><span aria-hidden="true">←</span> Catalogue</Button></div>
    <PageHeader eyebrow={`COURS · ${tutorialCourse.level.toLocaleUpperCase('fr')}`} title={tutorialCourse.title} description={tutorialCourse.description} aside={<Badge tone="green">Hors ligne</Badge>} />
    <Card className="course-detail-summary"><div className="course-detail-stat"><Icon name="book" /><div><strong>{tutorialCourse.lessons.length}</strong><span>leçons</span></div></div><div className="course-detail-stat"><Icon name="clock" /><div><strong>{tutorialCourse.estimatedMinutes} min</strong><span>durée estimée</span></div></div><div className="course-detail-progress"><div className="progress-summary"><span>Progression sur cet appareil</span><strong>{progress}%</strong></div><ProgressBar label={`Progression du cours : ${progress}%`} value={progress} /></div><Button variant="primary" onClick={() => navigate(`/lessons/${nextLessonId ?? tutorialCourse.lessons[0].id}`)}>{completed.length ? 'Reprendre' : 'Commencer'}<Icon name="arrow" size={16} /></Button></Card>

    <div className="course-outline-heading"><div><span className="eyebrow">CONTENU DU PARCOURS</span><h2>Leçons</h2></div><span>{completed.length}/{tutorialCourse.lessons.length} terminées</span></div>
    <div className="course-lesson-list">{tutorialCourse.lessons.map((lesson, index) => {
      const done = completed.includes(lesson.id)
      return <Card as="article" className="course-lesson-row" key={lesson.id}><span className={`lesson-number ${done ? 'is-done' : ''}`}>{done ? <Icon name="check" size={14} /> : String(index + 1).padStart(2, '0')}</span><div className="course-lesson-copy"><h3>{lesson.title}</h3><p>{lesson.objectives[0] ?? lesson.description}</p></div><Button size="sm" onClick={() => navigate(`/lessons/${lesson.id}`)}>{done ? 'Revoir' : 'Ouvrir'}<Icon name="arrow" size={14} /></Button></Card>
    })}</div>
  </div>
}
