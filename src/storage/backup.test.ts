import { describe, expect, it } from 'vitest'
import { parseBackup } from './backup'

const record = { key: 'luau-academy.profile-name', value: 'Alex', revision: 1, updatedAt: '2026-01-01', deviceId: 'device' }
const backup = (records: unknown[]) => JSON.stringify({ format: 'luau-academy-backup', version: 1, records })

describe('import de sauvegarde', () => {
  it('conserve les enregistrements et leurs révisions', () => {
    expect(parseBackup(backup([record]))).toEqual([record])
  })
  it('refuse les formats inconnus, les doublons et les enregistrements incomplets', () => {
    expect(() => parseBackup('{')).toThrow()
    expect(() => parseBackup('{"format":"luau-academy-backup","version":2,"records":[]}')).toThrow()
    expect(() => parseBackup(backup([record, record]))).toThrow()
    expect(() => parseBackup(backup([{ ...record, key: 'other' }]))).toThrow()
    expect(() => parseBackup(backup([{ ...record, revision: 0 }]))).toThrow()
    expect(() => parseBackup(backup([{ ...record, value: null }]))).toThrow()
  })
})
