import { describe, expect, it } from 'vitest'
import { logicProjects } from './catalog'
import { projectPassed } from './validate'

describe('validation des projets', () => {
  it('exige tous les cas attendus et refuse une erreur', () => {
    const project = logicProjects[0]
    const tests = project.tests.map((test) => ({ id: test.id, passed: true, message: 'OK' }))
    expect(projectPassed(project, { tests })).toBe(true)
    expect(projectPassed(project, { tests: tests.slice(1) })).toBe(false)
    expect(projectPassed(project, { tests, error: 'Erreur' })).toBe(false)
    expect(projectPassed(project, { tests: tests.map((test) => ({ ...test, passed: false })) })).toBe(false)
  })
})
