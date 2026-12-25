// @vitest-environment node
import { describe, expect, it } from 'vitest'
import createLuauModule from '../../runtime/luau/generated/luau_vm.js'
import simulation from './roblox-simulation.luau?raw'

async function run(source: string, simulate = true) {
  const lines: string[] = []
  const vm = await createLuauModule({ print: (line) => lines.push(line), printErr: (line) => lines.push(line) })
  const program = simulate ? simulation + '\n' + source : source
  const status = vm.ccall('luau_run', 'number', ['string', 'number'], [program, new TextEncoder().encode(program).length])
  return { status, lines, error: String(vm.ccall('luau_error', 'string', [], [])) }
}

describe('Simulateur Roblox', () => {
  it('crée plusieurs Parts avec leurs propriétés et parents', async () => {
    const result = await run(`
      local part = Instance.new("Part")
      part.Name = "Bloc_" .. tostring(math.random(1000, 9999))
      part.Size = Vector3.new(4, 1, 4)
      part.Position = Vector3.new(0, 5, 0)
      part.Anchored = true
      part.Parent = workspace
      print(part.Name)
      local second = Instance.new("Part", workspace)
      second.Name = "Deux"
      print(part.Size.X, part.Size.Y, part.Size.Z, part.ClassName)
      __academy_emit_scene()
    `)
    expect(result.status, result.error).toBe(0)
    expect(result.lines[0]).toMatch(/^Bloc_\d+$/)
    expect(result.lines[1]).toBe('4\t1\t4\tPart')
    const scene = JSON.parse(result.lines[2].slice('__ACADEMY_SCENE__'.length))
    const root = scene.find((item: { name: string }) => item.name === 'Workspace')
    expect(scene).toEqual(expect.arrayContaining([
      expect.objectContaining({ className: 'Part', size: [4, 1, 4], position: [0, 5, 0], anchored: true, parentId: root.id }),
      expect.objectContaining({ name: 'Deux', parentId: root.id }),
    ]))
  })

  it('refuse les paramètres et API non simulés', async () => {
    for (const source of ['Vector3.new(1, "x", 3)', 'Instance.new("Unknown")', 'local p = Instance.new("Part"); p.Size = 4', 'local p = Instance.new("Part"); p.Parent = 3', 'local p = Instance.new("Part"); print(p.Unknown)']) {
      expect((await run(source)).status).not.toBe(0)
    }
  })

  it('n’expose pas les globals Roblox en mode standard', async () => {
    const result = await run('print(typeof(Instance), typeof(Vector3), typeof(workspace))', false)
    expect(result.lines).toEqual(['nil\tnil\tnil'])
  })
})
