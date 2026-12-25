import { localStore } from '../storage/local'
export type ScriptFile = { id: string; name: string; source: string }
export type Workspace = { files: ScriptFile[]; activeId: string }
export const workspaceKey = 'luau-academy.playground-workspace.v1'
export const starter = `local part = Instance.new("Part", workspace)
part.Name = "Cube"
part.Anchored = true
print(workspace:FindFirstChild("Cube").Name)
`
export const blank = '-- Écris ton code Luau ici\n'

export function readWorkspace(): Workspace {
  try {
    const saved: unknown = JSON.parse(localStore.getItem(workspaceKey) ?? 'null')
    if (saved && typeof saved === 'object' && 'files' in saved && Array.isArray(saved.files) && saved.files.length &&
      saved.files.every((file: unknown) => file && typeof file === 'object' && 'id' in file && typeof file.id === 'string' &&
        'name' in file && typeof file.name === 'string' && 'source' in file && typeof file.source === 'string') &&
      'activeId' in saved && typeof saved.activeId === 'string' && saved.files.some((file: ScriptFile) => file.id === saved.activeId)) {
      return saved as Workspace
    }
    const legacy = localStore.getItem('luau-academy.playground-draft')
    return { files: [{ id: 'main', name: 'main.luau', source: legacy ?? starter }], activeId: 'main' }
  } catch {
    return { files: [{ id: 'main', name: 'main.luau', source: starter }], activeId: 'main' }
  }
}

export function saveWorkspace(workspace: Workspace): boolean {
  try { localStore.setItem(workspaceKey, JSON.stringify(workspace)); return true } catch { return false }
}

export function normalizeFileName(name: string): string | null {
  const clean = name.trim().replace(/\.luau$/i, '')
  return /^[\p{L}\p{N}_-]{1,60}$/u.test(clean) ? `${clean}.luau` : null
}
