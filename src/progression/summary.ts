import { readExerciseHistory } from '../exercises/history'
import { exerciseBank } from '../exercises/bank'
import { statistics } from './store'

export function getLearningSummary() {
  const attempts = readExerciseHistory().filter((attempt) => exerciseBank.some((exercise) => exercise.id === attempt.exerciseId))
  const passed = attempts.filter((attempt) => attempt.status === 'passed').length
  return { ...statistics(), attempts: attempts.length, successRate: attempts.length ? Math.round(passed / attempts.length * 100) : null }
}

export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}` : `${minutes} min`
}
