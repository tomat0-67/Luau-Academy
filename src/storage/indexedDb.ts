import type { Snapshot, StorageBackend, StorageRecord, StorageState } from './types'

type StoredSnapshot = Snapshot & { records: StorageRecord[] }
type Meta = { key: string; value: string }

function request<T>(operation: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    operation.onsuccess = () => resolve(operation.result)
    operation.onerror = () => reject(operation.error ?? new Error('Erreur IndexedDB.'))
  })
}

function completed(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error ?? new Error('Transaction annulée.'))
    tx.onerror = () => reject(tx.error ?? new Error('Erreur IndexedDB.'))
  })
}

export class IndexedDbBackend implements StorageBackend {
  private database?: Promise<IDBDatabase>

  private open(): Promise<IDBDatabase> {
    this.database ??= new Promise((resolve, reject) => {
      const open = indexedDB.open('luau-academy', 2)
      open.onupgradeneeded = (event) => {
        const db = open.result
        if (!db.objectStoreNames.contains('records')) db.createObjectStore('records', { keyPath: 'key' })
        if (!db.objectStoreNames.contains('metadata')) db.createObjectStore('metadata', { keyPath: 'key' })
        if (!db.objectStoreNames.contains('snapshots')) db.createObjectStore('snapshots', { keyPath: 'id' })
        if (event.oldVersion === 1 && open.transaction) {
          const cursor = open.transaction.objectStore('records').openCursor()
          cursor.onsuccess = () => {
            const item = cursor.result
            if (!item) return
            item.update({ revision: 1, updatedAt: '', deviceId: '', ...item.value })
            item.continue()
          }
        }
      }
      open.onsuccess = () => { open.result.onversionchange = () => open.result.close(); resolve(open.result) }
      open.onerror = () => reject(open.error ?? new Error('Ouverture du stockage impossible.'))
      open.onblocked = () => reject(new Error('Ferme les autres onglets Luau Academy puis réessaie.'))
    })
    return this.database
  }

  private async transaction<T>(names: string[], mode: IDBTransactionMode, action: (tx: IDBTransaction) => Promise<T>): Promise<T> {
    const tx = (await this.open()).transaction(names, mode)
    const done = completed(tx)
    try {
      const result = await action(tx)
      await done
      return result
    } catch (error) {
      try { tx.abort() } catch { /* The transaction may already have ended. */ }
      await done.catch(() => {})
      throw error
    }
  }

  load(): Promise<StorageState> {
    return this.transaction(['records', 'metadata'], 'readonly', async (tx) => {
      const meta = await request<Meta | undefined>(tx.objectStore('metadata').get('device_id'))
      const records = await request<StorageRecord[]>(tx.objectStore('records').getAll())
      return { initialized: !!meta, deviceId: meta?.value ?? null, records }
    })
  }

  async initialize(deviceId: string, records: StorageRecord[]): Promise<StorageState> {
    await this.transaction(['records', 'metadata'], 'readwrite', async (tx) => {
      const metadata = tx.objectStore('metadata')
      if (await request(metadata.get('device_id'))) return
      for (const record of records) await request(tx.objectStore('records').add(record))
      await request(metadata.put({ key: 'device_id', value: deviceId }))
    })
    return this.load()
  }

  write(records: StorageRecord[]): Promise<void> {
    return this.transaction(['records'], 'readwrite', async (tx) => {
      const store = tx.objectStore('records')
      for (const record of records) {
        const existing = await request<StorageRecord | undefined>(store.get(record.key))
        if ((existing?.revision ?? 0) !== record.revision - 1) throw new Error(`Conflit de révision pour ${record.key}.`)
        await request(store.put(record))
      }
    })
  }

  private async snapshotIn(tx: IDBTransaction, snapshot: Snapshot) {
    const records = await request<StorageRecord[]>(tx.objectStore('records').getAll())
    const store = tx.objectStore('snapshots')
    await request(store.add({ ...snapshot, records } satisfies StoredSnapshot))
    const all = await request<StoredSnapshot[]>(store.getAll())
    all.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
    for (const old of all.slice(5)) await request(store.delete(old.id))
  }

  snapshot(snapshot: Snapshot) {
    return this.transaction(['records', 'snapshots'], 'readwrite', (tx) => this.snapshotIn(tx, snapshot))
  }

  snapshots(): Promise<Snapshot[]> {
    return this.transaction(['snapshots'], 'readonly', async (tx) =>
      (await request<StoredSnapshot[]>(tx.objectStore('snapshots').getAll()))
        .map(({ id, createdAt, label }) => ({ id, createdAt, label }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)),
    )
  }

  replace(records: StorageRecord[], snapshot: Snapshot) {
    return this.transaction(['records', 'snapshots'], 'readwrite', async (tx) => {
      await this.snapshotIn(tx, snapshot)
      const store = tx.objectStore('records')
      await request(store.clear())
      for (const record of records) await request(store.add(record))
    })
  }

  restore(id: string, snapshot: Snapshot) {
    return this.transaction(['records', 'snapshots'], 'readwrite', async (tx) => {
      const saved = await request<StoredSnapshot | undefined>(tx.objectStore('snapshots').get(id))
      if (!saved) throw new Error('Point de restauration introuvable.')
      await this.snapshotIn(tx, snapshot)
      const store = tx.objectStore('records')
      await request(store.clear())
      for (const record of saved.records) await request(store.add(record))
    })
  }
}
