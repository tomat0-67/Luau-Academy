import { localStore } from '../storage/local'

export type GuideProgress = { setup: boolean; studio: boolean; validatedSource: string }
const empty = (): GuideProgress => ({ setup: false, studio: false, validatedSource: '' })
const key = (id: string) => `luau-academy.project-guide.${id}`

export function readGuideProgress(id: string): GuideProgress {
  try {
    const value: unknown = JSON.parse(localStore.getItem(key(id)) ?? 'null')
    if (!value || typeof value !== 'object') return empty()
    return {
      setup: 'setup' in value && value.setup === true,
      studio: 'studio' in value && value.studio === true,
      validatedSource: 'validatedSource' in value && typeof value.validatedSource === 'string' ? value.validatedSource : '',
    }
  } catch { return empty() }
}

export function saveGuideProgress(id: string, progress: GuideProgress) {
  localStore.setItem(key(id), JSON.stringify(progress))
}
