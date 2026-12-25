import { useState } from 'react'
import { Badge, Button, Card, CodeBlock } from '../components/ui'
import { PlaygroundEditor } from '../editor/PlaygroundEditor'
import { difficultyLabels } from '../exercises/model'
import type { LuauRunResult } from '../exercises/engine'
import type { GuidedProject } from '../projects/catalog'
import { readGuideProgress, saveGuideProgress, type GuideProgress } from '../projects/guideProgress'
import { projectPassed, testProject } from '../projects/validate'
import { localStore } from '../storage/local'
import { readProgress, recordValidatedProject } from '../progression/store'
import { PageHeader } from './PageParts'

export function GuidedProjectPage({ project, navigate }: { project: GuidedProject; navigate: (to: string) => void }) {
  const draftKey = `luau-academy.project-draft.${project.id}`
  const [source, setSource] = useState(() => localStore.getItem(draftKey) ?? project.starterCode)
  const [progress, setProgress] = useState(() => readGuideProgress(project.id))
  const [completed, setCompleted] = useState(() => readProgress().activities.some((a) => a.kind === 'project' && a.id === project.id))
  const [result, setResult] = useState<LuauRunResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [showSolution, setShowSolution] = useState(false)
  const [showStudio, setShowStudio] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const [search, setSearch] = useState(0)
  const validated = !!progress.validatedSource && progress.validatedSource === source

  function save(next: GuideProgress) {
    try { saveGuideProgress(project.id, next); setProgress(next); return true }
    catch { setMessage('Impossible d’enregistrer l’avancement.'); return false }
  }

  function update(value: string) {
    setSource(value)
    setResult(null)
    setMessage('')
    try {
      localStore.setItem(draftKey, value)
      if (progress.validatedSource || progress.studio) save({ ...progress, validatedSource: '', studio: false })
    } catch { setMessage('Impossible d’enregistrer le brouillon.') }
  }

  async function validate() {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const output = await testProject(project, source)
      setResult(output)
      if (projectPassed(project, output)) {
        if (save({ ...progress, validatedSource: source, studio: false })) setMessage('Tests Luau réussis. Passe à la vérification dans Studio.')
      } else setMessage(output.error ?? 'Certains tests ont échoué.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Validation indisponible.') }
    finally { setBusy(false) }
  }

  function confirmStudio() {
    if (!progress.setup || !validated) return
    if (!save({ ...progress, studio: true })) return
    const reward = recordValidatedProject(project.id)
    if (reward.saved) {
      setCompleted(true)
      setMessage(`Projet terminé · +${reward.awarded} XP. Vérification Studio déclarée par toi.`)
    } else setMessage('Récompense non enregistrée. Réessaie.')
  }

  return <div className="content-page guided-project">
    <div className="back-link-row"><Button variant="ghost" onClick={() => navigate('/projects')}>← Projets</Button></div>
    <PageHeader eyebrow="PROJET ROBLOX GUIDÉ" title={project.title} description={project.description}
      aside={<Badge tone={completed ? 'green' : 'violet'}>{completed ? 'Terminé' : `${project.xp} XP`}</Badge>} />
    <div className="guide-meta"><Badge tone="blue">{difficultyLabels[project.difficulty]}</Badge><span>Environ {project.minutes} min</span></div>
    <Card className="guide-section"><h2>Avant de commencer</h2><h3>Objectifs</h3>
      <ul>{project.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
      <h3>Prérequis</h3><ul>{project.prerequisites.map((item) => <li key={item}>{item}</li>)}</ul>
    </Card>
    <ol className="guide-steps">
      <li><Card className="guide-section"><h2>1. Préparer la scène</h2><p>{project.setup}</p>
        <label className="guide-check"><input type="checkbox" checked={progress.setup} disabled={completed} onChange={(e) => save({ ...progress, setup: e.target.checked, studio: false })} /> J’ai préparé la scène</label>
      </Card></li>
      <li><Card className="guide-section"><h2>2. Écrire la logique</h2><p>{project.explanation}</p><p><strong>Exercice</strong> · {project.task}</p>
        <div className="playground-actions"><Button size="sm" variant="ghost" onClick={() => setSearch((n) => n + 1)}>Rechercher dans le code</Button></div>
        <PlaygroundEditor initialValue={source} onChange={update} searchRequest={search} />
        <div className="playground-actions"><Button variant="primary" disabled={busy} onClick={() => void validate()}>{busy ? 'Validation…' : 'Tester le projet'}</Button>
          <Button aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>{showSolution ? 'Masquer la proposition' : 'Voir une proposition'}</Button></div>
        {showSolution && <CodeBlock label="Proposition de module" code={project.solution} />}
        {result && <ul>{result.tests.map((test) => <li key={test.id}>{test.passed ? '✓' : '✗'} {test.message}</li>)}</ul>}
        {validated && <p>Tests Luau réussis.</p>}
        <h3>Question de compréhension</h3><p>{project.reflectionQuestion}</p>
        <Button size="sm" variant="ghost" aria-expanded={showAnswer} onClick={() => setShowAnswer((v) => !v)}>{showAnswer ? 'Masquer la réponse' : 'Afficher la réponse'}</Button>
        {showAnswer && <p>{project.reflectionAnswer}</p>}
      </Card></li>
      <li><Card className="guide-section"><h2>3. Relier et vérifier dans Studio</h2>
        <p>Copie ta fonction validée dans le ModuleScript ProjectLogic, puis ajoute le code de liaison à l’emplacement indiqué. {project.verification}</p>
        <Button aria-expanded={showStudio} onClick={() => setShowStudio((v) => !v)}>{showStudio ? 'Masquer le code de liaison' : 'Voir le code de liaison'}</Button>
        {showStudio && <><CodeBlock label="Code de liaison Roblox" code={project.studioCode} />
          {project.extraCode && <CodeBlock label="LocalScript complémentaire" code={project.extraCode} />}</>}
        <p>Résultat attendu · {project.objectives.join(' ')}</p>
        <Button variant="primary" disabled={!progress.setup || !validated || completed} onClick={confirmStudio}>
          {completed ? 'Projet terminé' : 'Confirmer la vérification dans Studio'}
        </Button>
        <p className="learning-disclaimer">La validation automatique porte sur la fonction Luau. La vérification dans Studio est déclarée par toi.</p>
      </Card></li>
    </ol>
    {message && <p role="status">{message}</p>}
  </div>
}
