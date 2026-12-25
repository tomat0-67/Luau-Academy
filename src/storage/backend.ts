import { invoke, isTauri } from '@tauri-apps/api/core'
import type { Snapshot, StorageBackend, StorageRecord, StorageState } from './types'
import { IndexedDbBackend } from './indexedDb'

class SqliteBackend implements StorageBackend {
  load() { return invoke<StorageState>('storage_load') }
  initialize(deviceId: string, records: StorageRecord[]) { return invoke<StorageState>('storage_initialize', { deviceId, records }) }
  write(records: StorageRecord[]) { return invoke<void>('storage_write', { records }) }
  snapshot(snapshot: Snapshot) { return invoke<void>('storage_snapshot', { snapshot }) }
  snapshots() { return invoke<Snapshot[]>('storage_snapshots') }
  replace(records: StorageRecord[], snapshot: Snapshot) { return invoke<void>('storage_replace', { records, snapshot }) }
  restore(id: string, snapshot: Snapshot) { return invoke<void>('storage_restore', { id, snapshot }) }
}

export function createBackend(): StorageBackend {
  return isTauri() ? new SqliteBackend() : new IndexedDbBackend()
}
