import { localStore } from '../storage/local'
import type { Exercise } from './model'
import { exerciseBank } from './bank'
import type { ValidationResult } from './engine'
import { readProgress, recordValidatedExercise } from '../progression/store'

const historyKey = 'luau-academy.exercise-results.v1'
export type ExerciseAttempt = { exerciseId: string; status: 'passed' | 'failed'; feedback: string; date: string; xp: number }

export function readExerciseHistory(): ExerciseAttempt[] {
  try {
    const data: unknown = JSON.parse(localStore.getItem(historyKey) ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter((item): item is ExerciseAttempt => item !== null && typeof item === 'object' && typeof item.exerciseId === 'string' && (item.status === 'passed' || item.status === 'failed') && typeof item.feedback === 'string' && typeof item.date === 'string' && Number.isFinite(item.xp) && item.xp >= 0)
  } catch { return [] }
}

export function recordAttempt(exercise: Exercise, result: ValidationResult): { attempt: ExerciseAttempt | null; saved: boolean } {
  if (result.status === 'unavailable') return { attempt: null, saved: false }
  const progress = readProgress()
  const history = readExerciseHistory()
  const alreadyPassed = progress.activities.some((item) => (item.kind === 'exercise' || item.kind === 'challenge') && item.id === exercise.id)
  const attempt: ExerciseAttempt = { exerciseId: exercise.id, status: result.status, feedback: result.feedback, date: new Date().toISOString(), xp: result.status === 'passed' && !alreadyPassed ? exercise.xp : 0 }
  try {
    localStore.setItem(historyKey, JSON.stringify([...history, attempt]))
    if (result.status === 'passed' && !recordValidatedExercise(exercise.id).saved) return { attempt, saved: false }
    return { attempt, saved: true }
  }
  catch { return { attempt, saved: false } }
}

export function getEarnedExerciseXp() {
  return readProgress().activities
    .filter((item) => item.kind === 'exercise' || item.kind === 'challenge')
    .reduce((total, item) => total + (exerciseBank.find((exercise) => exercise.id === item.id)?.xp ?? 0), 0)
}
