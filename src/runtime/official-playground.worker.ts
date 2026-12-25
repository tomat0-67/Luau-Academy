import createLuauModule from '../../runtime/luau/generated/luau_vm.js'
import prelude from './roblox-simulation.luau?raw'
import type { ConsoleLine, ProgramResult, ExecutionMode } from './playground'

const lines: ConsoleLine[] = []
function append(kind: ConsoleLine['kind'], text: string) {
  if (lines.length < 500) lines.push({ kind, text })
}

function fail(error: unknown) {
  self.postMessage({ type: 'result', result: {
    status: 'error', elapsedMs: 0, lines: [{ kind: 'error', text: String(error) }],
  } satisfies ProgramResult })
}

async function prepare() {
  const vm = await createLuauModule({
    print: (line) => append('print', line),
    printErr: (line) => append('warn', line),
  })
  self.onmessage = ({ data }: MessageEvent<{ source: string; mode: ExecutionMode }>) => {
    if (data.source.includes('\0')) { fail('Le code contient un caractère nul.'); return }
    const started = performance.now()
    try {
      const source = data.mode === 'simulator' ? prelude + '\n' + data.source : data.source
      const length = new TextEncoder().encode(source).length
      const status = vm.ccall('luau_run', 'number', ['string', 'number'], [source, length])
      if (status !== 0) append('error', String(vm.ccall('luau_error', 'string', [], [])))
      self.postMessage({ type: 'result', result: {
        status: status === 0 ? 'finished' : 'error',
        elapsedMs: Math.round(performance.now() - started), lines,
      } satisfies ProgramResult })
    } catch (error) { fail(error) }
  }
  self.postMessage({ type: 'ready' })
}

void prepare().catch(fail)
