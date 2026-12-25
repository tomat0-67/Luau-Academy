import { createBackend } from './backend'
import { makeSnapshot, newId, type Snapshot, type StorageBackend, type StorageRecord, type StorageState } from './types'

const prefix = 'luau-academy.'
let backend: StorageBackend | undefined
let deviceId = ''
let committed = new Map<string, StorageRecord>()
const dirty = new Map<string, string>()
let running: Promise<void> | null = null
let status: 'ready' | 'saving' | 'error' = 'ready'
let failure = ''
const listeners = new Set<() => void>()
let testStorage: Storage | undefined

function notify(next: typeof status, message = '') {
  status = next
  failure = message
  // Writes may originate during a render. Notify subscribers after React finishes it.
  queueMicrotask(() => listeners.forEach((listener) => listener()))
}

export function subscribeStorage(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export function storageStatus() { return status }
export function storageError() { return failure }

// Tests use the browser Storage interface synchronously.
export function configureTestStorage(storage: Storage) { testStorage = storage }

function applyState(state: StorageState) {
  deviceId = state.deviceId ?? ''
  committed = new Map(state.records.map((record) => [record.key, record]))
  dirty.clear()
  notify('ready')
}

export async function initializeStorage() {
  backend = createBackend()
  let state = await backend.load()
  if (!state.initialized) {
    const id = newId()
    const date = new Date().toISOString()
    const records: StorageRecord[] = []
    // Read the previous localStorage data only during the first initialization.
    const legacy = window.localStorage
    for (let index = 0; index < legacy.length; index++) {
      const key = legacy.key(index)
      if (!key?.startsWith(prefix)) continue
      const value = legacy.getItem(key)
      if (value !== null) records.push({ key, value, revision: 1, updatedAt: date, deviceId: id })
    }
    state = await backend.initialize(id, records)
  }
  if (!state.deviceId) throw new Error('Profil de stockage indisponible.')
  applyState(state)
  if (!localStore.getItem('luau-academy.profile-id')) localStore.setItem('luau-academy.profile-id', newId())
  if (!localStore.getItem('luau-academy.profile-name')) localStore.setItem('luau-academy.profile-name', 'apprenant')
  await flushStorage()
}

export const localStore = {
  getItem(key: string): string | null {
    if (testStorage) return testStorage.getItem(key)
    return dirty.get(key) ?? committed.get(key)?.value ?? null
  },
  setItem(key: string, value: string) {
    if (testStorage) { testStorage.setItem(key, value); return }
    if (!backend || !deviceId || !key.startsWith(prefix)) throw new Error('Stockage local non initialisé.')
    if (this.getItem(key) === value) return
    dirty.set(key, value)
    notify('saving')
    queueMicrotask(() => { void flushStorage().catch(() => {}) })
  },
}

export async function flushStorage(): Promise<void> {
  if (testStorage || !backend) return
  if (running) { await running; if (dirty.size) return flushStorage(); return }
  const currentBackend = backend
  const drain = async () => {
    try {
      while (dirty.size) {
        const batch = [...dirty].map(([key, value]) => ({
          key, value, revision: (committed.get(key)?.revision ?? 0) + 1,
          updatedAt: new Date().toISOString(), deviceId,
        }))
        await currentBackend.write(batch)
        for (const record of batch) {
          committed.set(record.key, record)
          if (dirty.get(record.key) === record.value) dirty.delete(record.key)
        }
      }
      notify('ready')
    } catch (error) {
      notify('error', error instanceof Error ? error.message : String(error))
      throw error
    }
  }
  running = drain()
  try { await running } finally { running = null }
}

export async function currentRecords(): Promise<StorageRecord[]> {
  await flushStorage()
  return [...committed.values()].sort((a, b) => a.key.localeCompare(b.key))
}

// Include unsaved edits when the database cannot be reached.
export function pendingRecords(): StorageRecord[] {
  const result = new Map(committed)
  for (const [key, value] of dirty) {
    result.set(key, { key, value, revision: (committed.get(key)?.revision ?? 0) + 1,
      updatedAt: new Date().toISOString(), deviceId })
  }
  return [...result.values()].sort((a, b) => a.key.localeCompare(b.key))
}

function requireBackend() {
  if (!backend) throw new Error('Stockage local non initialisé.')
  return backend
}

export async function createRestorePoint(label = 'Point manuel') {
  await flushStorage()
  await requireBackend().snapshot(makeSnapshot(label))
}

export async function listRestorePoints(): Promise<Snapshot[]> {
  return requireBackend().snapshots()
}

export async function importRecords(records: StorageRecord[]) {
  await flushStorage()
  const current = requireBackend()
  await current.replace(records, makeSnapshot('Avant import'))
  applyState(await current.load())
}

export async function restorePoint(id: string) {
  await flushStorage()
  const current = requireBackend()
  await current.restore(id, makeSnapshot('Avant restauration'))
  applyState(await current.load())
}

// Discard pending edits only after an explicit user confirmation.
export async function reloadStoredData() {
  if (running) await running.catch(() => {})
  applyState(await requireBackend().load())
}
