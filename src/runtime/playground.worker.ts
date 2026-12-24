import { LuauState } from 'luau-web'
import prelude from './roblox-simulation.luau?raw'
import type { ConsoleLine, ProgramResult } from './playground'
import type { LuauTestCase } from '../exercises/model'
import type { LuauRunResult } from '../exercises/engine'

const lines: ConsoleLine[] = []
function append(kind: ConsoleLine['kind'], values: unknown[]) {
  if (lines.length < 500) lines.push({ kind, text: values.map(String).join('\t') })
}

async function prepare() {
  const state = await LuauState.createAsync({
    print: (...values: unknown[]) => append('print', values),
    warn: (...values: unknown[]) => append('warn', values),
  })
  self.onmessage = async (event: MessageEvent<{ source: string } | { type: 'tests'; input: { source: string; tests: LuauTestCase[] } }>) => {
    if ('type' in event.data && event.data.type === 'tests') {
      state.destroy()
      const { source, tests } = event.data.input
      const result: LuauRunResult = { tests: [] }
      for (const test of tests) {
        const current = await LuauState.createAsync({ print: () => {}, warn: () => {} })
        try {
          const loaded = await current.loadstring(source, 'projet', true)()
          const fn: unknown = Array.isArray(loaded) ? loaded[0] : undefined
          if (typeof fn !== 'function') throw new Error('Le script doit renvoyer une fonction.')
          const values: unknown = await fn(...test.args)
          const actual: unknown = Array.isArray(values) ? values[0] : values
          const passed = JSON.stringify(actual ?? null) === JSON.stringify(test.expected)
          result.tests.push({ id: test.id, passed, message: `${test.label} · ${passed ? 'réussi' : 'résultat inattendu'}` })
        } catch (error) {
          result.tests.push({ id: test.id, passed: false, message: `${test.label} · ${String(error)}` })
        } finally { current.destroy() }
      }
      self.postMessage({ type: 'tests-result', result })
      return
    }
    const started = performance.now()
    let status: ProgramResult['status'] = 'finished'
    try {
      await state.loadstring(prelude, 'simulation', true)()
      await state.loadstring('source' in event.data ? event.data.source : '', 'programme', true)()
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
