export type StorageRecord = { key: string; value: string; revision: number; updatedAt: string; deviceId: string }
export type Snapshot = { id: string; createdAt: string; label: string }
export type StorageState = { initialized: boolean; deviceId: string | null; records: StorageRecord[] }

export interface StorageBackend {
  load(): Promise<StorageState>
  initialize(deviceId: string, records: StorageRecord[]): Promise<StorageState>
  write(records: StorageRecord[]): Promise<void>
  snapshot(snapshot: Snapshot): Promise<void>
  snapshots(): Promise<Snapshot[]>
  replace(records: StorageRecord[], snapshot: Snapshot): Promise<void>
  restore(id: string, snapshot: Snapshot): Promise<void>
}

export function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function makeSnapshot(label: string): Snapshot {
  return { id: newId(), createdAt: new Date().toISOString(), label }
}
