import { currentRecords, pendingRecords } from './local'
import type { StorageRecord } from './types'

export type Backup = { format: 'luau-academy-backup'; version: 1; exportedAt: string; records: StorageRecord[] }
export const maxBackupBytes = 20_000_000

export async function exportBackup(includePending = false): Promise<string> {
  const backup: Backup = {
    format: 'luau-academy-backup', version: 1, exportedAt: new Date().toISOString(), records: includePending ? pendingRecords() : await currentRecords(),
  }
  return JSON.stringify(backup, null, 2)
}

export function parseBackup(text: string): StorageRecord[] {
  if (new TextEncoder().encode(text).length > maxBackupBytes) throw new Error('Sauvegarde trop volumineuse.')
  let value: unknown
  try { value = JSON.parse(text) } catch { throw new Error('Le fichier ne contient pas de JSON valide.') }
  if (!value || typeof value !== 'object' || !('format' in value) || value.format !== 'luau-academy-backup' ||
    !('version' in value) || value.version !== 1 || !('records' in value) || !Array.isArray(value.records)) {
    throw new Error('Format de sauvegarde inconnu ou version non prise en charge.')
  }
  const seen = new Set<string>()
  return value.records.map((record: unknown) => {
    if (!record || typeof record !== 'object' || !('key' in record) || typeof record.key !== 'string' ||
      !record.key.startsWith('luau-academy.') || record.key.length > 200 || seen.has(record.key) ||
      !('value' in record) || typeof record.value !== 'string' || record.value.length > 10_000_000 ||
      !('revision' in record) || typeof record.revision !== 'number' || !Number.isSafeInteger(record.revision) || record.revision < 1 ||
      !('updatedAt' in record) || typeof record.updatedAt !== 'string' ||
      !('deviceId' in record) || typeof record.deviceId !== 'string') throw new Error('Enregistrement invalide ou dupliqué.')
    seen.add(record.key)
    return { key: record.key, value: record.value, revision: record.revision, updatedAt: record.updatedAt, deviceId: record.deviceId }
  })
}
