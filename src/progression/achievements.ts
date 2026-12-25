import { tutorialCourse } from '../learning/course'
import { activityDays, localDay, previousDay, type Activity, type Progress } from './store'

export type Achievement = { id: string; title: string; detail: string; unlockedAt: string | null }

export function getAchievements(progress: Progress): Achievement[] {
  const activities = [...progress.activities].sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
  const lessons = activities.filter((item) => item.kind === 'lesson')
  const exercises = activities.filter((item) => item.kind === 'exercise' || item.kind === 'challenge')
  const first = (items: Activity[]) => items[0]?.date ?? null
  const fundamentals = tutorialCourse.lessons.filter((lesson) => lesson.order <= 7).map((lesson) => lesson.id)
  const foundationLessons = lessons.filter((item) => fundamentals.includes(item.id))
  const days = activityDays(progress)
  let streakDate: string | null = null
  for (const day of [...days].sort()) {
    let count = 1
    let previous = previousDay(day)
    while (days.has(previous)) { count++; previous = previousDay(previous) }
    if (count >= 7) { streakDate = day; break }
  }
  return [
    { id: 'first-lesson', title: 'Première leçon', detail: 'Valider une leçon.', unlockedAt: first(lessons) },
    { id: 'first-exercise', title: 'Premier exercice réussi', detail: 'Réussir un exercice ou un défi.', unlockedAt: first(exercises) },
    { id: 'ten-lessons', title: 'Dix leçons', detail: 'Valider 10 leçons différentes.', unlockedAt: lessons[9]?.date ?? null },
    { id: 'first-program', title: 'Premier programme', detail: 'Exécuter un programme dans le Playground.', unlockedAt: first(activities.filter((item) => item.kind === 'program')) },
    { id: 'first-project', title: 'Premier projet terminé', detail: 'Valider les tests d’un mini-projet.', unlockedAt: first(activities.filter((item) => item.kind === 'project')) },
    { id: 'seven-days', title: 'Série de 7 jours', detail: 'Avoir une activité pendant 7 jours consécutifs.', unlockedAt: streakDate ? localDay(new Date(`${streakDate}T12:00:00`)) : null },
    { id: 'fundamentals', title: 'Maîtrise des fondamentaux', detail: 'Valider les 7 premières leçons.', unlockedAt: foundationLessons.length === fundamentals.length ? foundationLessons.at(-1)?.date ?? null : null },
  ]
}
