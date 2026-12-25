import { useEffect, useState } from 'react'
import { Button } from '../components/ui'
import { exportBackup, maxBackupBytes, parseBackup } from './backup'
import { createRestorePoint, importRecords, listRestorePoints, restorePoint } from './local'
import type { Snapshot, StorageRecord } from './types'

function message(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

export function StoragePanel() {
  const [backup, setBackup] = useState('')
  const [input, setInput] = useState('')
  const [preview, setPreview] = useState<StorageRecord[] | null>(null)
  const [points, setPoints] = useState<Snapshot[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    void listRestorePoints().then((items) => { if (active) setPoints(items) })
      .catch((error: unknown) => { if (active) setNotice(message(error)) })
    return () => { active = false }
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setNotice('')
    try { await action() } catch (error) { setNotice(message(error)) } finally { setBusy(false) }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([backup], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `luau-academy-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <section className="settings-section storage-panel" aria-label="Stockage et sauvegardes">
    <div><h2>Stockage et sauvegardes</h2><p>Les données sont enregistrées sur cet appareil. Conserve une copie de ta sauvegarde dans un endroit de ton choix.</p></div>
    <div className="storage-actions">
      <Button variant="secondary" disabled={busy} onClick={() => void run(async () => { setBackup(await exportBackup()); setNotice('Export prêt.') })}>Préparer l’export</Button>
      <Button variant="secondary" disabled={busy} onClick={() => void run(async () => { setBackup(await exportBackup(true)); setNotice('Export des données locales et des modifications en attente prêt.') })}>Exporter aussi les modifications en attente</Button>
      <Button variant="secondary" disabled={busy} onClick={() => void run(async () => { await createRestorePoint(); setPoints(await listRestorePoints()); setNotice('Point de restauration créé.') })}>Créer un point de restauration</Button>
    </div>
    {backup && <div className="storage-field"><label htmlFor="backup-export">Sauvegarde JSON à conserver</label>
      <textarea id="backup-export" readOnly value={backup} rows={5} />
      <Button variant="secondary" onClick={download}>Télécharger le JSON</Button>
    </div>}
    <div className="storage-field"><label htmlFor="backup-file">Importer un fichier JSON</label>
      <input id="backup-file" type="file" accept=".json,application/json" disabled={busy} onChange={(event) => {
        const file = event.target.files?.[0]
        if (!file) return
        setPreview(null)
        if (file.size > maxBackupBytes) { setNotice('Sauvegarde trop volumineuse.'); return }
        void run(async () => { setInput(await file.text()); setNotice('Fichier chargé. Vérifie son contenu avant de restaurer.') })
      }} />
      <label htmlFor="backup-import">Ou coller une sauvegarde JSON</label>
      <textarea id="backup-import" value={input} rows={5} onChange={(event) => { setInput(event.target.value); setPreview(null) }} />
      <Button variant="secondary" disabled={busy || !input.trim()} onClick={() => {
        try { setPreview(parseBackup(input)); setNotice('Sauvegarde valide.') } catch (error) { setPreview(null); setNotice(message(error)) }
      }}>Vérifier la sauvegarde</Button>
    </div>
    {preview && <div className="storage-field"><p>Cette sauvegarde contient {preview.length} enregistrement(s). L’import remplacera les données locales et créera un point de restauration.</p>
      <div className="storage-actions"><Button disabled={busy} onClick={() => void run(async () => { await importRecords(preview); window.location.reload() })}>Confirmer l’import</Button>
        <Button variant="ghost" onClick={() => setPreview(null)}>Annuler</Button></div>
    </div>}
    <div className="storage-field"><h3>Points de restauration</h3>
      {points.length === 0 ? <p>Aucun point de restauration disponible.</p> : <ul>{points.map((point) => <li key={point.id}>
        <span>{point.label} · {new Date(point.createdAt).toLocaleString('fr-FR')}</span>{' '}
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => setSelected(point.id)}>Restaurer</Button>
      </li>)}</ul>}
      {selected && <div><p>La restauration remplacera les données locales. Un point sera créé avant cette opération.</p>
        <div className="storage-actions"><Button disabled={busy} onClick={() => void run(async () => { await restorePoint(selected); window.location.reload() })}>Confirmer la restauration</Button>
          <Button variant="ghost" onClick={() => setSelected(null)}>Annuler</Button></div></div>}
    </div>
    {notice && <p role="status">{notice}</p>}
  </section>
}
