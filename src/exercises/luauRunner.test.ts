import { beforeEach, describe, expect, it, vi } from 'vitest'
import { invoke, isTauri } from '@tauri-apps/api/core'
import { getLuauRunner } from './luauRunner'
import { exerciseBank } from './bank'
import { validateExercise } from './engine'
import { isProgrammingExercise } from './model'
import correctionFixtures from './fixtures/programming-corrections.json'

vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn(), isTauri: vi.fn() }))

describe('adaptateur Luau natif', () => {
  beforeEach(() => vi.resetAllMocks())

  it('garde les corrections testées par Rust synchronisées avec la banque', () => {
    expect(correctionFixtures).toEqual(exerciseBank.filter(isProgrammingExercise).map((exercise) => ({
      source: exercise.correction, entryPoint: exercise.entryPoint, tests: exercise.tests,
    })))
  })

  it('ne propose pas de moteur natif dans le navigateur', () => {
    vi.mocked(isTauri).mockReturnValue(false)
    expect(getLuauRunner()).toBeUndefined()
    expect(invoke).not.toHaveBeenCalled()
  })

  it.each(exerciseBank.filter(isProgrammingExercise))('transmet les tests de $id au backend', async (exercise) => {
    vi.mocked(isTauri).mockReturnValue(true)
    vi.mocked(invoke).mockResolvedValue({
      tests: exercise.tests.map((test) => ({ id: test.id, passed: true, message: test.label })),
    })
    const result = await validateExercise(exercise, { kind: 'code', source: exercise.correction }, getLuauRunner())
    expect(result.status).toBe('passed')
    expect(invoke).toHaveBeenCalledWith('run_luau_exercise', {
      input: { source: exercise.correction, entryPoint: exercise.entryPoint, tests: exercise.tests },
    })
  })
})
