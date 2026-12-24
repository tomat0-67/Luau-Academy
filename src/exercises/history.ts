import type { Exercise } from './model'
import type { ValidationResult } from './engine'

const historyKey = 'luau-academy.exercise-results.v1'
export type ExerciseAttempt = { exerciseId: string; status: 'passed' | 'failed'; feedback: string; date: string; xp: number }

export function readExerciseHistory(): ExerciseAttempt[] {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(historyKey) ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter((item): item is ExerciseAttempt => item !== null && typeof item === 'object' && typeof item.exerciseId === 'string' && (item.status === 'passed' || item.status === 'failed') && typeof item.feedback === 'string' && typeof item.date === 'string' && Number.isFinite(item.xp) && item.xp >= 0)
  } catch { return [] }
}

export function recordAttempt(exercise: Exercise, result: ValidationResult): { attempt: ExerciseAttempt | null; saved: boolean } {
  if (result.status === 'unavailable') return { attempt: null, saved: false }
  const history = readExerciseHistory()
  const alreadyPassed = history.some((item) => item.exerciseId === exercise.id && item.status === 'passed')
  const attempt: ExerciseAttempt = { exerciseId: exercise.id, status: result.status, feedback: result.feedback, date: new Date().toISOString(), xp: result.status === 'passed' && !alreadyPassed ? exercise.xp : 0 }
  try { window.localStorage.setItem(historyKey, JSON.stringify([...history, attempt])); return { attempt, saved: true } }
  catch { return { attempt, saved: false } }
}

export function getEarnedExerciseXp() {
  return readExerciseHistory().reduce((total, item) => total + item.xp, 0)
}
