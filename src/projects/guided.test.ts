import { describe, expect, it } from 'vitest'
import { guidedProjects, logicProjects } from './catalog'
import { readGuideProgress, saveGuideProgress } from './guideProgress'

describe('catalogue des projets guidés', () => {
  it('couvre les trois niveaux avec des identifiants uniques et des étapes complètes', () => {
    expect(guidedProjects).toHaveLength(16)
    expect(new Set(logicProjects.map((p) => p.id)).size).toBe(logicProjects.length)
    expect(guidedProjects.filter((p) => p.difficulty === 'beginner')).toHaveLength(5)
    expect(guidedProjects.filter((p) => p.difficulty === 'intermediate')).toHaveLength(6)
    expect(guidedProjects.filter((p) => p.difficulty === 'advanced')).toHaveLength(5)
    for (const project of guidedProjects) {
      expect(project.minutes).toBeGreaterThan(0)
      for (const field of [project.setup, project.explanation, project.studioCode, project.verification, project.task, project.solution]) expect(field.length).toBeGreaterThan(0)
      expect(project.prerequisites.length).toBeGreaterThan(0)
      expect(project.objectives.length).toBeGreaterThan(0)
      expect(project.tests.length).toBeGreaterThanOrEqual(3)
      expect(new Set(project.tests.map((test) => test.id)).size).toBe(project.tests.length)
    }
  })
  it('enregistre séparément les étapes de chaque projet', () => {
    const id = guidedProjects[0].id
    const state = { setup: true, studio: false, validatedSource: 'return function() end' }
    saveGuideProgress(id, state)
    expect(readGuideProgress(id)).toEqual(state)
    expect(readGuideProgress(guidedProjects[1].id).setup).toBe(false)
  })
})
