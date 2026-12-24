import { invoke, isTauri } from '@tauri-apps/api/core'
import type { LuauRunResult, LuauTestRunner } from './engine'

// The native command evaluates each case in a fresh Luau VM.
export function getLuauRunner(): LuauTestRunner | undefined {
  if (!isTauri()) return undefined
  return {
    runTests: (input) => invoke<LuauRunResult>('run_luau_exercise', { input }),
  }
}
