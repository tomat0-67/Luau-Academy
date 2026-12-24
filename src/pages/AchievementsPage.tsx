import { Badge, Card, Icon } from '../components/ui'
import { readCompletedLessonIds, getCourseAchievements } from '../learning/progress'
import { tutorialCourse } from '../learning/course'
import { EmptyState, PageHeader } from './PageParts'

export function AchievementsPage() {
  const achievements = getCourseAchievements(readCompletedLessonIds().length)
  return <div className="content-page"><PageHeader eyebrow="APPRENTISSAGE" title="Succès" description="Les succès sont calculés à partir des leçons terminées sur cet appareil." aside={<Badge tone="neutral">{achievements.length} débloqué{achievements.length === 1 ? '' : 's'}</Badge>} />{achievements.length ? <div className="achievement-page-list">{achievements.map((achievement) => <Card as="article" className="achievement-page-card" key={achievement.id}><span className="achievement-mark"><Icon name="trophy" /></span><div><h2>{achievement.title}</h2><p>{achievement.detail}</p></div><Badge tone="green">Débloqué</Badge></Card>)}</div> : <EmptyState icon="trophy" title="Aucun succès pour le moment" detail={`Termine une leçon de « ${tutorialCourse.title} » pour débloquer ton premier succès.`} />}</div>
}
