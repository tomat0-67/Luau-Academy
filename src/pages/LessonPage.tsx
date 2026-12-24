import { Tutorial } from '../learning/Tutorial'
import { tutorialCourse } from '../learning/course'
import { EmptyState } from './PageParts'

export function LessonPage({ lessonId, navigate }: { lessonId: string; navigate: (to: string) => void }) {
  if (!tutorialCourse.lessons.some((lesson) => lesson.id === lessonId)) return <div className="content-page"><EmptyState icon="book" title="Leçon introuvable" detail="Cette leçon ne fait pas partie du parcours disponible." action="Voir les cours" onAction={() => navigate('/courses')} /></div>
  return <Tutorial initialLessonId={lessonId} onLessonChange={(id) => navigate(`/lessons/${id}`)} />
}
