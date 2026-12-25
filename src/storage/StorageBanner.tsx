import { useState, useSyncExternalStore } from 'react'
import { Button } from '../components/ui'
import { flushStorage, reloadStoredData, storageError, storageStatus, subscribeStorage } from './local'

export function StorageBanner() {
  const status = useSyncExternalStore(subscribeStorage, storageStatus)
  const [confirm, setConfirm] = useState(false)
  const [message, setMessage] = useState('')
  if (status !== 'error') return null
  return <div className="storage-warning" role="alert">
    <strong>Les dernières modifications ne sont pas enregistrées.</strong>
    <p>{storageError()}</p>
    <div className="storage-actions">
      <Button size="sm" variant="secondary" onClick={() => { void flushStorage().catch(() => {}) }}>Réessayer</Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirm(true)}>Recharger les données enregistrées</Button>
    </div>
    {confirm && <div><p>Les modifications en attente seront perdues. Tu peux d’abord les exporter dans les paramètres.</p>
      <Button size="sm" onClick={() => { void reloadStoredData().then(() => window.location.reload()).catch((error: unknown) => setMessage(String(error))) }}>Confirmer le rechargement</Button>{' '}
      <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Annuler</Button></div>}
    {message && <p>{message}</p>}
  </div>
}
