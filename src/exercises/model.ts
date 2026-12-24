export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced'
export type ExerciseType = 'multiple-choice' | 'true-false' | 'complete-code' | 'find-error' | 'write-function' | 'fix-program' | 'challenge' | 'code-comprehension'

export type ExerciseOption = { id: string; label: string; feedback: string }
export type LuauValue = null | boolean | number | string | LuauValue[] | { [key: string]: LuauValue }
export type LuauTestCase = { id: string; label: string; args: LuauValue[]; expected: LuauValue }

type ExerciseBase = {
  id: string
  title: string
  description: string
  difficulty: ExerciseDifficulty
  statement: string
  correction: string
  explanation: string
  hints: string[]
  xp: number
}

export type ChoiceExercise = ExerciseBase & {
  type: 'multiple-choice' | 'find-error' | 'code-comprehension'
  code?: string
  options: ExerciseOption[]
  correctOptionId: string
}

export type BooleanExercise = ExerciseBase & {
  type: 'true-false'
  correctAnswer: boolean
  feedback: { true: string; false: string }
}

export type ProgrammingExercise = ExerciseBase & {
  type: 'complete-code' | 'write-function' | 'fix-program' | 'challenge'
  starterCode: string
  entryPoint: string
  tests: LuauTestCase[]
}

export type Exercise = ChoiceExercise | BooleanExercise | ProgrammingExercise
export type ExerciseAnswer = { kind: 'choice'; optionId: string } | { kind: 'boolean'; value: boolean } | { kind: 'code'; source: string }

export const exerciseTypeLabels: Record<ExerciseType, string> = {
  'multiple-choice': 'QCM', 'true-false': 'Vrai ou faux', 'complete-code': 'Compléter du code',
  'find-error': 'Trouver une erreur', 'write-function': 'Écrire une fonction', 'fix-program': 'Corriger un programme',
  challenge: 'Défi de programmation', 'code-comprehension': 'Compréhension de code',
}

export const difficultyLabels: Record<ExerciseDifficulty, string> = {
  beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé',
}

export function isProgrammingExercise(exercise: Exercise): exercise is ProgrammingExercise {
  return 'tests' in exercise
}
