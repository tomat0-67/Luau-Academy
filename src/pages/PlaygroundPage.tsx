import { useEffect, useRef, useState } from 'react'
import { Badge, Button, Card } from '../components/ui'
import { PlaygroundEditor } from '../editor/PlaygroundEditor'
import { startProgram, type ExecutionMode, type ProgramHandle, type ProgramResult } from '../runtime/playground'
import { SceneExplorer } from '../components/SceneExplorer'
import { blank, normalizeFileName, readWorkspace, saveWorkspace, starter } from '../runtime/workspace'
import { PageHeader } from './PageParts'
import { recordProgramRun } from '../progression/store'

export function PlaygroundPage() {
  const [workspace, setWorkspace] = useState(readWorkspace)
  const [mode, setMode] = useState<ExecutionMode>('simulator')
  const [searchRequest, setSearchRequest] = useState(0)
  const [editorRevision, setEditorRevision] = useState(0)
  const [result, setResult] = useState<ProgramResult | null>(null)
  const [running, setRunning] = useState(false)
  const [notice, setNotice] = useState('')
  const [fileAction, setFileAction] = useState<'add' | 'rename' | 'delete' | 'reset' | null>(null)
  const [fileName, setFileName] = useState('')
  const [formError, setFormError] = useState('')
  const run = useRef<ProgramHandle | null>(null)
  const mounted = useRef(true)
  const active = workspace.files.find((file) => file.id === workspace.activeId) ?? workspace.files[0]

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; run.current?.stop() }
  }, [])
  useEffect(() => {
    if (!saveWorkspace(workspace)) setNotice('Le stockage local est indisponible. Garde cette page ouverte pour conserver tes scripts.')
  }, [workspace])

  function updateSource(source: string) {
    setWorkspace((previous) => ({ ...previous, files: previous.files.map((file) => file.id === previous.activeId ? { ...file, source } : file) }))
  }

  function openAction(action: NonNullable<typeof fileAction>) {
    setFileName(action === 'rename' ? active.name : '')
    setFormError('')
    setFileAction(action)
  }

  function applyAction() {
    if (fileAction === 'add' || fileAction === 'rename') {
      const name = normalizeFileName(fileName)
      if (!name) { setFormError('Utilise des lettres, chiffres, tirets ou underscores.'); return }
      if (workspace.files.some((file) => file.name.toLowerCase() === name.toLowerCase() && (fileAction === 'add' || file.id !== active.id))) {
        setFormError('Ce nom existe déjà.'); return
      }
      if (fileAction === 'add') {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
        setWorkspace((previous) => ({ files: [...previous.files, { id, name, source: blank }], activeId: id }))
      } else {
        setWorkspace((previous) => ({ ...previous, files: previous.files.map((file) => file.id === active.id ? { ...file, name } : file) }))
      }
    } else if (fileAction === 'delete' && workspace.files.length > 1) {
      setWorkspace((previous) => {
        const files = previous.files.filter((file) => file.id !== active.id)
        return { files, activeId: files[0].id }
      })
    } else if (fileAction === 'reset') {
      updateSource(active.id === 'main' ? starter : blank)
      setEditorRevision((value) => value + 1)
      setResult(null)
    }
    setFileAction(null)
  }

  async function execute() {
    if (run.current) return
    setResult(null)
    setRunning(true)
    try {
      const handle = startProgram(active.source, mode)
      run.current = handle
      const output = await handle.result
      if (output.status === 'finished' && active.source.trim()) recordProgramRun()
      if (mounted.current) setResult(output)
    } catch (error) {
      if (mounted.current) setResult({ status: 'error', elapsedMs: 0, lines: [{ kind: 'error', text: String(error) }] })
    } finally {
      run.current = null
      if (mounted.current) setRunning(false)
    }
  }

  const actionTitle = fileAction === 'add' ? 'Nouveau fichier' : fileAction === 'rename' ? 'Renommer le fichier' : fileAction === 'delete' ? 'Supprimer ce fichier ?' : 'Réinitialiser ce fichier ?'
  return <div className="content-page">
    <PageHeader eyebrow="ÉDITEUR" title="Playground Luau" description="Écris et exécute du Luau, puis explore les résultats dans la console." />
    <Card className="playground-panel">
      <label>Mode d’exécution{' '}
        <select value={mode} disabled={running} onChange={(event) => {
          setMode(event.target.value as ExecutionMode)
          setResult(null)
        }}>
          <option value="standard">Luau standard</option>
          <option value="simulator">Roblox Simulator</option>
        </select>
      </label>
      {mode === 'simulator' && <p className="playground-note">Les API Roblox sont simulées. Cet environnement ne remplace pas Roblox Studio.</p>}
      <div className="playground-toolbar">
        <div className="playground-files" aria-label="Fichiers ouverts">
          {workspace.files.map((file) => <button key={file.id} className={file.id === active.id ? 'file-tab active' : 'file-tab'} aria-pressed={file.id === active.id}
            onClick={() => { setWorkspace((previous) => ({ ...previous, activeId: file.id })); setFileAction(null) }}>{file.name}</button>)}
        </div>
        <Button size="sm" onClick={() => openAction('add')}>Ajouter</Button>
      </div>
      <PlaygroundEditor key={`${active.id}-${editorRevision}`} initialValue={active.source} onChange={updateSource} searchRequest={searchRequest} />
      <div className="playground-actions">
        <Button variant="primary" disabled={running} onClick={() => void execute()}>Exécuter</Button>
        {running && <Button onClick={() => run.current?.stop()}>Interrompre</Button>}
        <Button onClick={() => setSearchRequest((value) => value + 1)}>Rechercher / remplacer</Button>
        <Button onClick={() => openAction('reset')}>Réinitialiser</Button>
        <Button variant="ghost" onClick={() => openAction('rename')}>Renommer</Button>
        <Button variant="ghost" disabled={workspace.files.length < 2} onClick={() => openAction('delete')}>Supprimer</Button>
        <Button variant="ghost" onClick={() => setNotice(saveWorkspace(workspace) ? 'Scripts enregistrés sur cet appareil.' : 'Enregistrement indisponible.')}>Enregistrer</Button>
      </div>
      {fileAction && <div className="playground-confirm" role="group" aria-label={actionTitle}>
        <strong>{actionTitle}</strong>
        {(fileAction === 'add' || fileAction === 'rename') ? <form onSubmit={(event) => { event.preventDefault(); applyAction() }}>
          <label>Nom du fichier <input value={fileName} onChange={(event) => setFileName(event.target.value)} autoFocus /></label>
          <Button size="sm" variant="primary" type="submit">Valider</Button>
        </form> : <><p>Le contenu actuel de {active.name} sera perdu.</p><Button size="sm" onClick={applyAction}>Confirmer</Button></>}
        <Button size="sm" variant="ghost" onClick={() => setFileAction(null)}>Annuler</Button>
        {formError && <p role="alert">{formError}</p>}
      </div>}
      {notice && <p role="status">{notice}</p>}
      <p className="playground-note">Le fichier actif est exécuté seul. Les fichiers sont enregistrés automatiquement sur cet appareil.</p>
    </Card>
    {mode === 'simulator' && <SceneExplorer objects={result?.scene ?? []} />}
    <Card className="playground-panel">
      <div className="card-heading"><h2>Console</h2><Badge tone={result?.status === 'error' ? 'neutral' : 'blue'}>{running ? 'En cours' : result ? ({ finished: 'Terminé', error: 'Erreur', stopped: 'Interrompu' }[result.status]) : 'En attente'}</Badge></div>
      <div className="playground-console" role="log" aria-live="polite">
        {result?.lines.length ? result.lines.map((line, index) => <div key={index} className={`console-${line.kind}`}><span>{line.kind}</span> {line.text}</div>) : <p>{result ? 'Aucune sortie.' : 'Exécute le fichier pour voir sa sortie.'}</p>}
      </div>
      {result && <p className="playground-note">Durée · {result.elapsedMs} ms</p>}
    </Card>
    <p className="learning-disclaimer">La simulation fournit quelques objets Roblox et événements déclenchés explicitement. Les API complètes, la physique et les services de Studio ne sont pas disponibles ici.</p>
  </div>
}
