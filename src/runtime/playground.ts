export type ConsoleLine = { kind: 'print' | 'warn' | 'error' | 'message'; text: string }
export type ExecutionMode = 'standard' | 'simulator'
export type SceneObject = { id: number; name: string; className: string; parentId: number | null; size?: number[]; position?: number[]; anchored?: boolean }
export type ProgramResult = { scene?: SceneObject[]; status: 'finished' | 'error' | 'stopped'; elapsedMs: number; lines: ConsoleLine[] }
export type ProgramHandle = { result: Promise<ProgramResult>; stop: () => void }

export const executionMs = 3000

export function startProgram(source: string, mode: ExecutionMode = 'simulator'): ProgramHandle {
  const program = mode === 'simulator'
    ? 'local function __academy_program()\n' + source + '\nend\n__academy_program()\n__academy_emit_scene()'
    : source
  const handle = '__TAURI_INTERNALS__' in window ? startNative(program, mode) : startWorker(program, mode)
  return {
    stop: handle.stop,
    result: handle.result.then((result) => {
      if (mode !== 'simulator') return result
      let scene: SceneObject[] | undefined
      const lines = result.lines.filter((line) => {
        if (line.kind !== 'print' || !line.text.startsWith('__ACADEMY_SCENE__')) return true
        try { scene = JSON.parse(line.text.slice('__ACADEMY_SCENE__'.length)) as SceneObject[] } catch { /* Invalid snapshot */ }
        return false
      })
      return { ...result, lines, scene }
    }),
  }
}

function startNative(source: string, mode: ExecutionMode): ProgramHandle {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
  const result = import('@tauri-apps/api/core').then(({ invoke }) =>
    invoke<ProgramResult>('run_luau_program', { id, source, simulate: mode === 'simulator' }),
  )
  return {
    result,
    stop: () => { void import('@tauri-apps/api/core').then(({ invoke }) => invoke('stop_luau_program', { id })).catch(() => {}) },
  }
}

function startWorker(source: string, mode: ExecutionMode): ProgramHandle {
  const worker = new Worker(new URL('./official-playground.worker.ts', import.meta.url), { type: 'module' })
  let finish: (result: ProgramResult) => void = () => {}
  let timer: ReturnType<typeof setTimeout>
  const started = performance.now()
  let done = false
  const settle = (result: ProgramResult) => {
    if (done) return
    done = true
    clearTimeout(timer)
    worker.terminate()
    finish(result)
  }
  const stopped = (text: string): ProgramResult => ({
    status: 'stopped', elapsedMs: Math.round(performance.now() - started), lines: [{ kind: 'message', text }],
  })
  const result = new Promise<ProgramResult>((resolve) => { finish = resolve })
  timer = setTimeout(() => settle(stopped('Chargement du runtime interrompu.')), 15000)
  worker.onmessage = (event: MessageEvent<{ type: 'ready' } | { type: 'result'; result: ProgramResult }>) => {
    if (event.data.type === 'ready') {
      clearTimeout(timer)
      timer = setTimeout(() => settle(stopped('Temps d’exécution dépassé.')), executionMs)
      worker.postMessage({ source, mode })
    } else settle(event.data.result)
  }
  worker.onerror = (event) => settle({ status: 'error', elapsedMs: Math.round(performance.now() - started), lines: [{ kind: 'error', text: event.message || 'Erreur du runtime.' }] })
  return { result, stop: () => settle(stopped('Exécution interrompue.')) }
}
