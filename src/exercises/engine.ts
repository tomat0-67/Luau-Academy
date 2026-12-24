import { isProgrammingExercise, type Exercise, type ExerciseAnswer, type LuauTestCase } from './model'

export type TestResult = { id: string; passed: boolean; message: string }
export type LuauRunResult = { tests: TestResult[]; error?: string }

// An implementation must execute the source in a real, isolated Luau runtime.
// The engine never interprets source or substitutes text matching for execution.
export interface LuauTestRunner {
  runTests(input: { source: string; entryPoint: string; tests: LuauTestCase[] }): Promise<LuauRunResult>
}

export type ValidationResult = {
  status: 'passed' | 'failed' | 'unavailable'
  feedback: string
  tests?: TestResult[]
}

export async function validateExercise(exercise: Exercise, answer: ExerciseAnswer, runner?: LuauTestRunner): Promise<ValidationResult> {
  if (isProgrammingExercise(exercise)) {
    if (answer.kind !== 'code') return { status: 'failed', feedback: 'Une réponse sous forme de code est attendue.' }
    if (!runner) return { status: 'unavailable', feedback: 'Le runtime Luau isolé n’est pas disponible. Ton code n’a pas été exécuté.' }
    if (!exercise.tests.length) return { status: 'unavailable', feedback: 'Aucun test Luau n’est défini pour cet exercice.' }
    try {
      const result = await runner.runTests({ source: answer.source, entryPoint: exercise.entryPoint, tests: exercise.tests })
      if (result.error) return { status: 'failed', feedback: result.error, tests: result.tests }
      const complete = exercise.tests.every((test) => result.tests.some((actual) => actual.id === test.id && actual.passed))
      return { status: complete ? 'passed' : 'failed', feedback: complete ? exercise.explanation : 'Certains tests n’ont pas réussi.', tests: result.tests }
    } catch {
      return { status: 'unavailable', feedback: 'L’exécuteur Luau n’a pas pu terminer les tests. Réessaie plus tard.' }
    }
  }

  if (exercise.type === 'true-false') {
    if (answer.kind !== 'boolean') return { status: 'failed', feedback: 'Choisis vrai ou faux.' }
    const passed = answer.value === exercise.correctAnswer
    return { status: passed ? 'passed' : 'failed', feedback: passed ? exercise.explanation : exercise.feedback[String(answer.value) as 'true' | 'false'] }
  }

  if (answer.kind !== 'choice') return { status: 'failed', feedback: 'Choisis une réponse.' }
  const option = exercise.options.find((item) => item.id === answer.optionId)
  if (!option) return { status: 'failed', feedback: 'Cette réponse ne fait pas partie des choix.' }
  const passed = option.id === exercise.correctOptionId
  return { status: passed ? 'passed' : 'failed', feedback: passed ? exercise.explanation : option.feedback }
}
