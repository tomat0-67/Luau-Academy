import { beforeEach, describe, expect, it, vi } from 'vitest'
import { exerciseBank } from './bank'
import { validateExercise, type LuauTestRunner } from './engine'
import { getEarnedExerciseXp, readExerciseHistory, recordAttempt } from './history'
import { isProgrammingExercise, type Exercise } from './model'

function exerciseById(id: string): Exercise {
  const exercise = exerciseBank.find((item) => item.id === id)
  if (!exercise) throw new Error(`Unknown exercise ${id}`)
  return exercise
}

describe('moteur d’exercices', () => {
  beforeEach(() => window.localStorage.clear())

  it.each([
    ['qcm-variables', 'a', 'b'],
    ['erreur-comparaison', '2', '1'],
    ['lecture-boucle', '6', '3'],
  ])('valide les choix et explique les erreurs de %s', async (id, correct, wrong) => {
    const exercise = exerciseById(id)
    expect(await validateExercise(exercise, { kind: 'choice', optionId: correct })).toMatchObject({ status: 'passed' })
    const failed = await validateExercise(exercise, { kind: 'choice', optionId: wrong })
    expect(failed.status).toBe('failed')
    expect(failed.feedback.length).toBeGreaterThan(0)
    expect((await validateExercise(exercise, { kind: 'choice', optionId: 'absent' })).status).toBe('failed')
  })

  it('valide vrai ou faux', async () => {
    const exercise = exerciseById('vrai-faux-index')
    expect((await validateExercise(exercise, { kind: 'boolean', value: true })).status).toBe('passed')
    expect((await validateExercise(exercise, { kind: 'boolean', value: false })).status).toBe('failed')
  })

  it.each(['completer-somme', 'fonction-produit', 'corriger-bonus', 'defi-seuil'])('exige un exécuteur Luau pour %s', async (id) => {
    const exercise = exerciseById(id)
    expect(isProgrammingExercise(exercise)).toBe(true)
    const answer = { kind: 'code', source: 'source fournie par l’élève' } as const
    expect((await validateExercise(exercise, answer)).status).toBe('unavailable')
    if (!isProgrammingExercise(exercise)) throw new Error('Expected programming exercise')
    // This stub tests the runner contract only. It does not execute Luau.
    const runTests = vi.fn(async () => ({ tests: exercise.tests.map((test) => ({ id: test.id, passed: true, message: 'Contrat vérifié' })) }))
    const runner: LuauTestRunner = { runTests }
    expect((await validateExercise(exercise, answer, runner)).status).toBe('passed')
    expect(runTests).toHaveBeenCalledWith({ source: answer.source, entryPoint: exercise.entryPoint, tests: exercise.tests })
    expect((await validateExercise(exercise, answer, { runTests: async () => ({ tests: [] }) })).status).toBe('failed')
  })

  it('signale les erreurs de l’exécuteur sans attribuer de XP', async () => {
    const exercise = exerciseById('completer-somme')
    const result = await validateExercise(exercise, { kind: 'code', source: '' }, { runTests: async () => { throw new Error('indisponible') } })
    expect(result.status).toBe('unavailable')
    expect(recordAttempt(exercise, result).attempt).toBeNull()
    expect(getEarnedExerciseXp()).toBe(0)
  })

  it('conserve les tentatives et attribue les XP une seule fois', async () => {
    const exercise = exerciseById('qcm-variables')
    const failed = await validateExercise(exercise, { kind: 'choice', optionId: 'b' })
    const passed = await validateExercise(exercise, { kind: 'choice', optionId: 'a' })
    recordAttempt(exercise, failed)
    recordAttempt(exercise, passed)
    recordAttempt(exercise, passed)
    expect(readExerciseHistory().map((attempt) => attempt.xp)).toEqual([0, 10, 0])
    expect(getEarnedExerciseXp()).toBe(10)
  })

  it('définit un exemple complet pour chacun des huit types', () => {
    expect(new Set(exerciseBank.map((exercise) => exercise.type)).size).toBe(8)
    expect(new Set(exerciseBank.map((exercise) => exercise.id)).size).toBe(exerciseBank.length)
    for (const exercise of exerciseBank) {
      expect(exercise.hints.length).toBeGreaterThan(0)
      expect(exercise.explanation.length).toBeGreaterThan(0)
      if (isProgrammingExercise(exercise)) expect(exercise.tests.length).toBeGreaterThan(0)
    }
  })
})
