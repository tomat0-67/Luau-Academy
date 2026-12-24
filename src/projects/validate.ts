import { getLuauRunner } from '../exercises/luauRunner'
import type { LuauRunResult } from '../exercises/engine'
import type { LogicProject } from './catalog'

export async function testProject(project: LogicProject, source: string): Promise<LuauRunResult> {
  const input = { source, entryPoint: project.entryPoint, tests: project.tests }
  const runner = getLuauRunner()
  if (runner) return runner.runTests(input)

  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../runtime/playground.worker.ts', import.meta.url), { type: 'module' })
    let timer: ReturnType<typeof setTimeout>
    const finish = (result?: LuauRunResult, error?: Error) => {
      clearTimeout(timer)
      worker.terminate()
      if (error) reject(error)
      else resolve(result ?? { tests: [] })
    }
    timer = setTimeout(() => finish(undefined, new Error('Chargement du runtime interrompu.')), 15000)
    worker.onmessage = (event: MessageEvent<{ type: string; result?: LuauRunResult }>) => {
      if (event.data.type === 'ready') {
        clearTimeout(timer)
        timer = setTimeout(() => finish(undefined, new Error('Temps de validation dépassé.')), 3000)
        worker.postMessage({ type: 'tests', input })
      } else if (event.data.type === 'tests-result') finish(event.data.result)
      else finish(undefined, new Error('Le runtime Luau n’a pas pu démarrer.'))
    }
    worker.onerror = () => finish(undefined, new Error('Le runtime Luau est indisponible.'))
  })
}

export function projectPassed(project: LogicProject, result: LuauRunResult) {
  return !result.error && project.tests.length > 0 && project.tests.every((test) =>
    result.tests.some((actual) => actual.id === test.id && actual.passed),
  )
}
