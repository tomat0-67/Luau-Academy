import { LuauState } from 'luau-web'
import prelude from './roblox-simulation.luau?raw'
import type { ConsoleLine, ProgramResult } from './playground'

const lines: ConsoleLine[] = []
function append(kind: ConsoleLine['kind'], values: unknown[]) {
  if (lines.length < 500) lines.push({ kind, text: values.map(String).join('\t') })
}

async function prepare() {
  const state = await LuauState.createAsync({
    print: (...values: unknown[]) => append('print', values),
    warn: (...values: unknown[]) => append('warn', values),
  })
  self.onmessage = async (event: MessageEvent<{ source: string }>) => {
    const started = performance.now()
    let status: ProgramResult['status'] = 'finished'
    try {
      await state.loadstring(prelude, 'simulation', true)()
      await state.loadstring(event.data.source, 'programme', true)()
    } catch (error) {
      status = 'error'
      append('error', [error instanceof Error ? error.message : String(error)])
    } finally {
      state.destroy()
    }
    self.postMessage({ type: 'result', result: { status, elapsedMs: Math.round(performance.now() - started), lines } satisfies ProgramResult })
  }
  self.postMessage({ type: 'ready' })
}

void prepare().catch((error: unknown) => {
  self.postMessage({ type: 'result', result: { status: 'error', elapsedMs: 0, lines: [{ kind: 'error', text: String(error) }] } satisfies ProgramResult })
})
