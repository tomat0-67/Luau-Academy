// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { LuauState } from 'luau-web'
import simulation from './roblox-simulation.luau?raw'
import { logicProjects } from '../projects/catalog'

describe('VM Luau WebAssembly', () => {
  it('exécute du Luau et les objets simulés', async () => {
    const output: string[] = []
    const state = await LuauState.createAsync({ print: (...values: unknown[]) => output.push(values.map(String).join('\t')) })
    try {
      await state.loadstring(simulation, 'simulation', true)()
      await state.loadstring(`local p = Instance.new("Part", workspace)
p.Name = "Cube"
local n: number = 2
n += 3
p.Touched:Connect(function(other) print(other.Name) end)
p:SimulateTouch({Name = "Joueur"})
print(workspace:FindFirstChild("Cube").Name, n)
game:GetService("Players").PlayerAdded:Connect(function(player) print(player.Name) end)
game:GetService("Players"):AddPlayer("Alex")`, 'programme', true)()
      expect(output).toEqual(['Joueur', 'Cube\t5', 'Alex'])
    } finally { state.destroy() }
  })

  it('exécute les solutions des mini-projets avec Luau', async () => {
    for (const project of logicProjects) {
      for (const test of project.tests) {
        const state = await LuauState.createAsync()
        try {
          const loaded: unknown = await state.loadstring(project.solution, 'projet', true)()
          const fn: unknown = Array.isArray(loaded) ? loaded[0] : undefined
          expect(typeof fn).toBe('function')
          if (typeof fn !== 'function') throw new Error('Fonction absente')
          const values: unknown = await fn(...test.args)
          expect(Array.isArray(values) ? values[0] : values).toEqual(test.expected)
        } finally { state.destroy() }
      }
    }
  })

  it('signale une erreur de compilation', async () => {
    const state = await LuauState.createAsync()
    try { expect(() => state.loadstring('local =', 'programme', true)).toThrow() }
    finally { state.destroy() }
  })
})
