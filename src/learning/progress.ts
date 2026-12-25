import { localStore } from '../storage/local'
import { tutorialCourse } from './course'
import { readProgress } from '../progression/store'

export const completedLessonsStorageKey = `luau-academy.completed.${tutorialCourse.id}`
const lastLessonStorageKey = `luau-academy.last-lesson.${tutorialCourse.id}`
const lessonIds = new Set(tutorialCourse.lessons.map((lesson) => lesson.id))

export function readCompletedLessonIds(): string[] {
  return readProgress().activities.filter((activity) => activity.kind === 'lesson').map((activity) => activity.id)
}

// Old self-marked lessons are retained for reference and require quiz validation for XP.
export function readLegacyLessonIds(): string[] {
  try {
    const value: unknown = JSON.parse(localStore.getItem(completedLessonsStorageKey) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && lessonIds.has(id)) : []
  } catch { return [] }
}

export function getLastCompletedLessonId() {
  return readCompletedLessonIds().at(-1) ?? null
}

export function readLastLessonId() {
  try {
    const id = localStore.getItem(lastLessonStorageKey)
    return id && lessonIds.has(id) ? id : getLastCompletedLessonId()
  } catch { return getLastCompletedLessonId() }
}

export function rememberLesson(id: string) {
  if (!lessonIds.has(id)) return
  try { localStore.setItem(lastLessonStorageKey, id) } catch { /* Storage may be unavailable. */ }
}

export function getNextLessonId() {
  const completed = new Set(readCompletedLessonIds())
  return tutorialCourse.lessons.find((lesson) => !completed.has(lesson.id))?.id ?? null
}

