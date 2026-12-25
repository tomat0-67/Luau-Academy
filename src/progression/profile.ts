import { localStore } from '../storage/local'
const profileNameKey = 'luau-academy.profile-name'

export function readProfileName() {
  try { return localStore.getItem(profileNameKey)?.trim().slice(0, 32) || 'apprenant' } catch { return 'apprenant' }
}

export function writeProfileName(name: string) {
  const safeName = name.trim().slice(0, 32)
  if (!safeName) return false
  try { localStore.setItem(profileNameKey, safeName); return true } catch { return false }
}
