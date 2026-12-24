import { beforeEach, describe, expect, it } from 'vitest'
import { normalizeFileName, readWorkspace, saveWorkspace, starter, workspaceKey } from './workspace'

describe('fichiers du Playground', () => {
  beforeEach(() => localStorage.clear())

  it('importe le brouillon historique', () => {
    localStorage.setItem('luau-academy.playground-draft', 'print(42)')
    expect(readWorkspace().files[0].source).toBe('print(42)')
  })

  it('restaure les fichiers et le fichier actif', () => {
    const workspace = { files: [{ id: 'a', name: 'main.luau', source: starter }, { id: 'b', name: 'test.luau', source: 'print(1)' }], activeId: 'b' }
    expect(saveWorkspace(workspace)).toBe(true)
    expect(readWorkspace()).toEqual(workspace)
    localStorage.setItem(workspaceKey, '{"files":[]}')
    expect(readWorkspace().files).toHaveLength(1)
  })

  it('normalise les noms de fichiers', () => {
    expect(normalizeFileName(' exemple.luau ')).toBe('exemple.luau')
    expect(normalizeFileName('../test')).toBeNull()
  })
})
