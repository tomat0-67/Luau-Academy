import { Badge, Button, Card, Icon, ProgressBar } from '../components/ui'
import { tutorialCourse } from '../learning/course'
import { getCourseAchievements, readLastLessonId, getNextLessonId, readCompletedLessonIds } from '../learning/progress'
import { dashboardDemo } from '../progression/demoDashboard'
import { getEarnedExerciseXp } from '../exercises/history'
import { PageHeader } from './PageParts'

function formatLearningTime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return hours > 0 ? `${hours} h ${remainder.toString().padStart(2, '0')}` : `${remainder} min`
}

export function DashboardPage({ displayName, navigate }: { displayName: string; navigate: (to: string) => void }) {
  const completed = readCompletedLessonIds()
  const lastLessonId = readLastLessonId()
  const nextLessonId = getNextLessonId()
  const lastLesson = tutorialCourse.lessons.find((lesson) => lesson.id === lastLessonId)
  const nextLesson = tutorialCourse.lessons.find((lesson) => lesson.id === nextLessonId)
  const achievements = getCourseAchievements(completed.length).slice(-3).reverse()
  const courseProgress = Math.round((completed.length / tutorialCourse.lessons.length) * 100)
  const dailyProgress = Math.min(100, Math.round((dashboardDemo.todayMinutes / dashboardDemo.dailyGoalMinutes) * 100))

  return <div className="content-page dashboard-full">
    <PageHeader eyebrow="ESPACE PERSONNEL" title={`Bonjour, ${displayName}.`} description="Voici où tu en es dans ton apprentissage." aside={<Badge tone="neutral">Progression locale</Badge>} />

    <aside className="demo-notice" aria-label="À propos des données de démonstration"><span className="demo-tag">DÉMO</span><p>Le niveau, les XP, la série et le temps affichés ci-dessous sont des exemples. Les XP des exercices validés sont enregistrés séparément.</p></aside>
    <div className="earned-xp-line"><span>XP gagnés aux exercices</span><strong>{getEarnedExerciseXp()} XP</strong><Button variant="ghost" size="sm" onClick={() => navigate('/exercises')}>Voir les exercices<Icon name="arrow" size={14} /></Button></div>

    <section className="dashboard-stat-grid" aria-label="Indicateurs de démonstration">
      <Card className="dashboard-stat"><div className="dashboard-stat-top"><span className="stat-icon violet-icon"><Icon name="spark" size={17} /></span><Badge tone="neutral">DÉMO</Badge></div><span className="stat-label">Niveau actuel</span><strong className="stat-value">{dashboardDemo.level}</strong><span className="stat-caption">{dashboardDemo.levelName}</span></Card>
      <Card className="dashboard-stat"><div className="dashboard-stat-top"><span className="stat-icon blue-icon"><Icon name="trophy" size={17} /></span><Badge tone="neutral">DÉMO</Badge></div><span className="stat-label">XP totale</span><strong className="stat-value">{dashboardDemo.totalXp.toLocaleString('fr-FR')}</strong><span className="stat-caption">sur {dashboardDemo.nextLevelXp.toLocaleString('fr-FR')} XP pour le niveau suivant</span></Card>
      <Card className="dashboard-stat"><div className="dashboard-stat-top"><span className="stat-icon green-icon"><Icon name="spark" size={17} /></span><Badge tone="neutral">DÉMO</Badge></div><span className="stat-label">Série d’apprentissage</span><strong className="stat-value">{dashboardDemo.streakDays} jours</strong><span className="stat-caption">Exemple de série active</span></Card>
      <Card className="dashboard-stat"><div className="dashboard-stat-top"><span className="stat-icon blue-icon"><Icon name="clock" size={17} /></span><Badge tone="neutral">DÉMO</Badge></div><span className="stat-label">Temps d’apprentissage</span><strong className="stat-value">{formatLearningTime(dashboardDemo.learningMinutes)}</strong><span className="stat-caption">Exemple de temps cumulé</span></Card>
    </section>

    <section className="dashboard-main-grid">
      <Card as="section" className="dashboard-progress-card"><div className="card-heading"><div><span className="eyebrow">PARCOURS DISPONIBLE</span><h2>{tutorialCourse.title}</h2></div><Badge tone="blue">{tutorialCourse.level}</Badge></div><p className="dashboard-course-description">{tutorialCourse.description}</p><div className="progress-summary"><span>{completed.length} sur {tutorialCourse.lessons.length} leçons terminées</span><strong>{courseProgress}%</strong></div><ProgressBar label={`Progression du cours : ${courseProgress}%`} value={courseProgress} /><div className="dashboard-lesson-links"><div><span className="eyebrow">DERNIÈRE LEÇON</span><strong>{lastLesson?.title ?? 'Pas encore commencée'}</strong></div><Button size="sm" onClick={() => navigate(lastLesson ? `/lessons/${lastLesson.id}` : `/courses/${tutorialCourse.id}`)}>{lastLesson ? 'Reprendre' : 'Commencer'}<Icon name="arrow" size={15} /></Button></div></Card>

      <Card as="section" className="daily-goal-card"><div className="card-heading"><div><span className="eyebrow">OBJECTIF DU JOUR</span><h2>Temps d’apprentissage</h2></div><Badge tone="neutral">DÉMO</Badge></div><div className="daily-goal-time"><strong>{dashboardDemo.todayMinutes}</strong><span>/ {dashboardDemo.dailyGoalMinutes} min</span></div><ProgressBar label="Objectif quotidien de démonstration" value={dailyProgress} /><p>Exemple d’objectif quotidien. Le temps réel n’est pas encore mesuré.</p><Button variant="ghost" size="sm" onClick={() => navigate('/courses')}>Voir les cours<Icon name="arrow" size={15} /></Button></Card>
    </section>

    <section className="dashboard-lower-grid">
      <Card as="section" className="recommendation-card"><div className="card-heading"><div><span className="eyebrow">À SUIVRE</span><h2>Prochaine leçon recommandée</h2></div><span className="recommend-icon"><Icon name="book" /></span></div>{nextLesson ? <><h3>{nextLesson.title}</h3><p>{nextLesson.objectives[0] ?? nextLesson.description}</p><Button variant="primary" size="sm" onClick={() => navigate(`/lessons/${nextLesson.id}`)}>Ouvrir la leçon<Icon name="arrow" size={15} /></Button></> : <><p>Tu as terminé toutes les leçons de ce parcours.</p><Button size="sm" onClick={() => navigate(`/courses/${tutorialCourse.id}`)}>Revoir le parcours<Icon name="arrow" size={15} /></Button></>}</Card>

      <Card as="section" className="recent-achievements"><div className="card-heading"><div><span className="eyebrow">PROGRESSION RÉELLE</span><h2>Succès récents</h2></div><Button variant="ghost" size="sm" onClick={() => navigate('/achievements')}>Tout voir<Icon name="arrow" size={14} /></Button></div>{achievements.length ? <ul className="achievement-list">{achievements.map((achievement) => <li key={achievement.id}><span className="achievement-mark"><Icon name="trophy" size={16} /></span><span><strong>{achievement.title}</strong><small>{achievement.detail}</small></span><Icon className="achievement-check" name="check" size={15} /></li>)}</ul> : <div className="achievement-empty"><span className="achievement-mark"><Icon name="trophy" size={16} /></span><p>Aucun succès pour le moment. Termine une leçon pour en débloquer un.</p></div>}
      </Card>
    </section>
  </div>
}
