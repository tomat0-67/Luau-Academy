import { tutorialCourse } from './course'

export const completedLessonsStorageKey = `luau-academy.completed.${tutorialCourse.id}`
const lastLessonStorageKey = `luau-academy.last-lesson.${tutorialCourse.id}`
const lessonIds = new Set(tutorialCourse.lessons.map((lesson) => lesson.id))

export function readCompletedLessonIds(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(completedLessonsStorageKey) ?? '[]')
    return Array.isArray(value)
      ? [...new Set(value.filter((entry): entry is string => typeof entry === 'string' && lessonIds.has(entry)))]
      : []
  } catch {
    return []
  }
}

export function writeCompletedLessonIds(ids: string[]) {
  const safeIds = [...new Set(ids.filter((id) => lessonIds.has(id)))]
  try {
    window.localStorage.setItem(completedLessonsStorageKey, JSON.stringify(safeIds))
    return true
  } catch {
    return false
  }
}

export function getLastCompletedLessonId() {
  return readCompletedLessonIds().at(-1) ?? null
}

export function readLastLessonId() {
  try {
    const id = window.localStorage.getItem(lastLessonStorageKey)
    return id && lessonIds.has(id) ? id : getLastCompletedLessonId()
  } catch { return getLastCompletedLessonId() }
}

export function rememberLesson(id: string) {
  if (!lessonIds.has(id)) return
  try { window.localStorage.setItem(lastLessonStorageKey, id) } catch { /* Storage may be unavailable. */ }
}

export function getNextLessonId() {
  const completed = new Set(readCompletedLessonIds())
  return tutorialCourse.lessons.find((lesson) => !completed.has(lesson.id))?.id ?? null
}

export type CourseAchievement = { id: 'first-lesson' | 'halfway' | 'course-complete'; title: string; detail: string }

export function getCourseAchievements(completedCount = readCompletedLessonIds().length): CourseAchievement[] {
  const achievements: CourseAchievement[] = []
  if (completedCount >= 1) achievements.push({ id: 'first-lesson', title: 'Première leçon', detail: 'Une leçon du parcours terminée' })
  if (completedCount >= Math.ceil(tutorialCourse.lessons.length / 2)) achievements.push({ id: 'halfway', title: 'À mi-parcours', detail: 'La moitié des leçons terminées' })
  if (completedCount >= tutorialCourse.lessons.length) achievements.push({ id: 'course-complete', title: 'Parcours terminé', detail: 'Toutes les leçons terminées' })
  return achievements
}
