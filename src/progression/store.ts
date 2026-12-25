import { localStore } from '../storage/local'
import { tutorialCourse } from '../learning/course'
import { exerciseBank } from '../exercises/bank'
import { logicProjects } from '../projects/catalog'
import { levelForXp, progressionConfig } from './config'

export type ActivityKind = 'lesson' | 'exercise' | 'challenge' | 'project' | 'program'
export type Activity = { kind: ActivityKind; id: string; date: string }
export type Progress = { version: 1; activities: Activity[]; secondsByDay: Record<string, number>; dailyMinutes: number }
export const progressKey = 'luau-academy.progress.v1'
const legacyAttemptsKey = 'luau-academy.exercise-results.v1'

function reward(kind: ActivityKind, id: string): number | null {
  if (kind === 'lesson') return tutorialCourse.lessons.some((lesson) => lesson.id === id) ? progressionConfig.lessonXp : null
  if (kind === 'exercise' || kind === 'challenge') {
    const exercise = exerciseBank.find((item) => item.id === id && (item.type === 'challenge') === (kind === 'challenge'))
    return exercise?.xp ?? null
  }
  if (kind === 'project') return logicProjects.find((project) => project.id === id)?.xp ?? null
  if (kind === 'program' && id === 'first-run') return 0
  return null
}

export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function empty(): Progress {
  return { version: 1, activities: [], secondsByDay: {}, dailyMinutes: progressionConfig.defaultDailyMinutes }
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function cleanActivities(values: unknown): Activity[] {
  if (!Array.isArray(values)) return []
  const seen = new Set<string>()
  return values.flatMap((item: unknown) => {
    if (!item || typeof item !== 'object' || !('kind' in item) || !('id' in item) || !('date' in item)) return []
    const { kind, id, date } = item
    if (typeof kind !== 'string' || typeof id !== 'string' || !validDate(date) || reward(kind as ActivityKind, id) === null) return []
    const key = `${kind}:${id}`
    if (seen.has(key)) return []
    seen.add(key)
    return [{ kind: kind as ActivityKind, id, date }]
  })
}

function migrateAttempts(): Activity[] {
  try {
    const attempts: unknown = JSON.parse(localStore.getItem(legacyAttemptsKey) ?? '[]')
    if (!Array.isArray(attempts)) return []
    return cleanActivities(attempts.flatMap((attempt: unknown) => {
      if (!attempt || typeof attempt !== 'object' || !('status' in attempt) || attempt.status !== 'passed' || !('exerciseId' in attempt) || typeof attempt.exerciseId !== 'string' || !('date' in attempt)) return []
      const exercise = exerciseBank.find((item) => item.id === attempt.exerciseId)
      return exercise ? [{ kind: exercise.type === 'challenge' ? 'challenge' : 'exercise', id: exercise.id, date: attempt.date }] : []
    }))
  } catch { return [] }
}

function persist(progress: Progress): boolean {
  try { localStore.setItem(progressKey, JSON.stringify(progress)); return true } catch { return false }
}

export function readProgress(): Progress {
  try {
    const raw = localStore.getItem(progressKey)
    if (raw === null) {
      const initial = { ...empty(), activities: migrateAttempts() }
      persist(initial)
      return initial
    }
    const data: unknown = JSON.parse(raw)
    if (!data || typeof data !== 'object' || !('version' in data) || data.version !== 1) return empty()
    const secondsByDay: Record<string, number> = {}
    if ('secondsByDay' in data && data.secondsByDay && typeof data.secondsByDay === 'object') {
      for (const [day, seconds] of Object.entries(data.secondsByDay)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(day) && typeof seconds === 'number' && Number.isFinite(seconds) && seconds >= 0) secondsByDay[day] = seconds
      }
    }
    const goal = 'dailyMinutes' in data ? data.dailyMinutes : undefined
    return {
      version: 1, activities: cleanActivities('activities' in data ? data.activities : []), secondsByDay,
      dailyMinutes: typeof goal === 'number' && Number.isInteger(goal) && goal >= progressionConfig.minDailyMinutes && goal <= progressionConfig.maxDailyMinutes ? goal : progressionConfig.defaultDailyMinutes,
    }
  } catch { return empty() }
}

function addActivity(kind: ActivityKind, id: string, now = new Date()) {
  const xp = reward(kind, id)
  if (xp === null) return { saved: false, awarded: 0 }
  const progress = readProgress()
  if (progress.activities.some((activity) => activity.kind === kind && activity.id === id)) return { saved: true, awarded: 0 }
  progress.activities.push({ kind, id, date: now.toISOString() })
  const saved = persist(progress)
  return { saved, awarded: saved ? xp : 0 }
}

export function validateLesson(lessonId: string, answerIndex: number) {
  const lesson = tutorialCourse.lessons.find((item) => item.id === lessonId)
  if (!lesson || !Number.isInteger(answerIndex) || lesson.quiz.answerIndex !== answerIndex) return { saved: false, awarded: 0, correct: false }
  return { ...addActivity('lesson', lessonId), correct: true }
}

// Called only after the corresponding exercise validator returns "passed".
export function recordValidatedExercise(id: string) {
  const exercise = exerciseBank.find((item) => item.id === id)
  return exercise ? addActivity(exercise.type === 'challenge' ? 'challenge' : 'exercise', id) : { saved: false, awarded: 0 }
}

// Called only after all project tests pass.
export function recordValidatedProject(id: string) { return addActivity('project', id) }

export function recordProgramRun() { return addActivity('program', 'first-run') }

export function setDailyMinutes(minutes: number) {
  if (!Number.isInteger(minutes) || minutes < progressionConfig.minDailyMinutes || minutes > progressionConfig.maxDailyMinutes) return false
  const progress = readProgress()
  progress.dailyMinutes = minutes
  return persist(progress)
}

export function addLearningSeconds(seconds: number, now = new Date()) {
  if (!Number.isFinite(seconds) || seconds <= 0) return false
  const progress = readProgress()
  const day = localDay(now)
  progress.secondsByDay[day] = (progress.secondsByDay[day] ?? 0) + Math.min(seconds, progressionConfig.heartbeatMs / 1000)
  return persist(progress)
}

export function activityDays(progress: Progress): Set<string> {
  const days = new Set(Object.entries(progress.secondsByDay).filter(([, seconds]) => seconds >= 60).map(([day]) => day))
  for (const activity of progress.activities) days.add(localDay(new Date(activity.date)))
  return days
}

export function previousDay(day: string): string {
  const date = new Date(`${day}T12:00:00`)
  date.setDate(date.getDate() - 1)
  return localDay(date)
}

export function streakFor(progress: Progress, now = new Date()) {
  const days = activityDays(progress)
  let day = localDay(now)
  if (!days.has(day)) day = previousDay(day)
  let streak = 0
  while (days.has(day)) { streak++; day = previousDay(day) }
  return streak
}

export function statistics(progress = readProgress(), now = new Date()) {
  const count = (kind: ActivityKind) => progress.activities.filter((item) => item.kind === kind).length
  const xp = progress.activities.reduce((sum, item) => sum + (reward(item.kind, item.id) ?? 0), 0)
  return {
    xp, level: levelForXp(xp), lessons: count('lesson'), exercises: count('exercise') + count('challenge'),
    challenges: count('challenge'), projects: count('project'), streak: streakFor(progress, now),
    seconds: Object.values(progress.secondsByDay).reduce((sum, value) => sum + value, 0),
    todaySeconds: progress.secondsByDay[localDay(now)] ?? 0, dailyMinutes: progress.dailyMinutes,
  }
}
