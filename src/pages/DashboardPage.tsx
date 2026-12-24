import { useState, type FormEvent } from 'react'
import { Badge, Button, Card, Icon, ProgressBar, type IconName } from '../components/ui'
import { tutorialCourse } from '../learning/course'
import { readLastLessonId, getNextLessonId, readCompletedLessonIds } from '../learning/progress'
import { getAchievements } from '../progression/achievements'
import { progressionConfig } from '../progression/config'
import { setDailyMinutes, readProgress } from '../progression/store'
import { formatDuration, getLearningSummary } from '../progression/summary'
import { PageHeader } from './PageParts'

export function DashboardPage({ displayName, navigate }: { displayName: string; navigate: (to: string) => void }) {
  const progress = readProgress()
  const stats = getLearningSummary()
  const completed = readCompletedLessonIds()
  const lastLesson = tutorialCourse.lessons.find((lesson) => lesson.id === readLastLessonId())
  const nextLesson = tutorialCourse.lessons.find((lesson) => lesson.id === getNextLessonId())
  const achievements = getAchievements(progress).filter((item) => item.unlockedAt).sort((a, b) => Date.parse(b.unlockedAt!) - Date.parse(a.unlockedAt!)).slice(0, 3)
  const courseProgress = Math.round(completed.length / tutorialCourse.lessons.length * 100)
  const dailyProgress = Math.min(100, Math.round(stats.todaySeconds / (stats.dailyMinutes * 60) * 100))
  const [goal, setGoal] = useState(String(stats.dailyMinutes))
  const [goalMessage, setGoalMessage] = useState('')

  function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(goal)
    if (!setDailyMinutes(value)) { setGoalMessage('Objectif invalide ou stockage indisponible.'); return }
    setGoalMessage('Objectif enregistré.')
  }

  const cards: { label: string; value: string; caption: string; icon: IconName }[] = [
    { label: 'Niveau actuel', value: String(stats.level.level), caption: stats.level.next === null ? 'Dernier niveau' : `Prochain seuil · ${stats.level.next} XP`, icon: 'spark' },
    { label: 'XP totale', value: String(stats.xp), caption: 'Récompenses validées', icon: 'trophy' },
    { label: 'Série d’apprentissage', value: `${stats.streak} jour${stats.streak === 1 ? '' : 's'}`, caption: 'Jours actifs consécutifs', icon: 'spark' },
    { label: 'Temps d’apprentissage', value: formatDuration(stats.seconds), caption: 'Temps actif enregistré', icon: 'clock' },
    { label: 'Leçons terminées', value: String(stats.lessons), caption: 'Quiz validés', icon: 'book' },
    { label: 'Exercices réussis', value: String(stats.exercises), caption: stats.successRate === null ? 'Aucune tentative' : `${stats.successRate}% de réussite des tentatives`, icon: 'exercise' },
    { label: 'Projets terminés', value: String(stats.projects), caption: `${stats.challenges} défi${stats.challenges === 1 ? '' : 's'} validé${stats.challenges === 1 ? '' : 's'}`, icon: 'projects' },
  ]

  return <div className="content-page dashboard-full">
    <PageHeader eyebrow="ESPACE PERSONNEL" title={`Bonjour, ${displayName}.`} description="Ta progression sur cet appareil." aside={<Badge tone="neutral">Progression locale</Badge>} />
    <section className="dashboard-stat-grid" aria-label="Statistiques d’apprentissage">
      {cards.map((card, index) => <Card className="dashboard-stat" key={card.label}><div className="dashboard-stat-top"><span className={`stat-icon ${index % 2 ? 'blue-icon' : 'violet-icon'}`}><Icon name={card.icon} size={17} /></span></div>
        <span className="stat-label">{card.label}</span><strong className="stat-value">{card.value}</strong><span className="stat-caption">{card.caption}</span></Card>)}
    </section>
    <div className="progress-summary"><span>Progression du niveau</span><strong>{stats.level.percent}%</strong></div>
    <ProgressBar label="Progression du niveau" value={stats.level.percent} />
    <section className="dashboard-main-grid">
      <Card as="section" className="dashboard-progress-card"><div className="card-heading"><div><span className="eyebrow">PARCOURS DISPONIBLE</span><h2>{tutorialCourse.title}</h2></div><Badge tone="blue">{tutorialCourse.level}</Badge></div><p className="dashboard-course-description">{tutorialCourse.description}</p>
        <div className="progress-summary"><span>{completed.length} sur {tutorialCourse.lessons.length} leçons validées</span><strong>{courseProgress}%</strong></div><ProgressBar label="Progression du cours" value={courseProgress} />
        <div className="dashboard-lesson-links"><div><span className="eyebrow">DERNIÈRE LEÇON</span><strong>{lastLesson?.title ?? 'Pas encore commencée'}</strong></div><Button size="sm" onClick={() => navigate(lastLesson ? `/lessons/${lastLesson.id}` : `/courses/${tutorialCourse.id}`)}>{lastLesson ? 'Reprendre' : 'Commencer'}<Icon name="arrow" size={15} /></Button></div>
      </Card>
      <Card as="section" className="daily-goal-card"><div className="card-heading"><div><span className="eyebrow">OBJECTIF DU JOUR</span><h2>Temps d’apprentissage</h2></div></div>
        <div className="daily-goal-time"><strong>{Math.floor(stats.todaySeconds / 60)}</strong><span>/ {stats.dailyMinutes} min</span></div><ProgressBar label="Objectif quotidien" value={dailyProgress} />
        <form className="progress-goal-form" onSubmit={saveGoal}><label htmlFor="daily-goal">Objectif en minutes</label><input id="daily-goal" type="number" min={progressionConfig.minDailyMinutes} max={progressionConfig.maxDailyMinutes} step="1" value={goal} onChange={(event) => setGoal(event.target.value)} /><Button size="sm" type="submit">Enregistrer</Button></form>
        {goalMessage && <p role="status">{goalMessage}</p>}
      </Card>
    </section>
    <section className="dashboard-lower-grid">
      <Card as="section" className="recommendation-card"><div className="card-heading"><div><span className="eyebrow">À SUIVRE</span><h2>Prochaine leçon recommandée</h2></div><span className="recommend-icon"><Icon name="book" /></span></div>
        {nextLesson ? <><h3>{nextLesson.title}</h3><p>{nextLesson.objectives[0] ?? nextLesson.description}</p><Button variant="primary" size="sm" onClick={() => navigate(`/lessons/${nextLesson.id}`)}>Ouvrir la leçon<Icon name="arrow" size={15} /></Button></> :
          <><p>Tu as validé toutes les leçons du parcours.</p><Button size="sm" onClick={() => navigate(`/courses/${tutorialCourse.id}`)}>Revoir le parcours</Button></>}
      </Card>
      <Card as="section" className="recent-achievements"><div className="card-heading"><div><span className="eyebrow">PROGRESSION</span><h2>Succès récents</h2></div><Button variant="ghost" size="sm" onClick={() => navigate('/achievements')}>Tout voir<Icon name="arrow" size={14} /></Button></div>
        {achievements.length ? <ul className="achievement-list">{achievements.map((item) => <li key={item.id}><span className="achievement-mark"><Icon name="trophy" size={16} /></span><span><strong>{item.title}</strong><small>{item.detail}</small></span><Icon className="achievement-check" name="check" size={15} /></li>)}</ul> :
          <div className="achievement-empty"><span className="achievement-mark"><Icon name="trophy" size={16} /></span><p>Aucun succès pour le moment.</p></div>}
      </Card>
    </section>
  </div>
}
