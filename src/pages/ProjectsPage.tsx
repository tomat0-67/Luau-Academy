import { localStore } from '../storage/local'
import { useState } from 'react'
import { Badge, Button, Card, CodeBlock, Icon } from '../components/ui'
import { tutorialCourse } from '../learning/course'
import { logicProjects, type LogicProject } from '../projects/catalog'
import { projectPassed, testProject } from '../projects/validate'
import { readProgress, recordValidatedProject } from '../progression/store'
import type { LuauRunResult } from '../exercises/engine'
import { EmptyState, PageHeader } from './PageParts'

export function ProjectsPage({ navigate }: { navigate: (to: string) => void }) {
  const progress = readProgress()
  const guide = tutorialCourse.lessons.find((lesson) => lesson.id === 'projets-complets')
  return <div className="content-page"><PageHeader eyebrow="PRATIQUE" title="Projets" description="Valide la logique de mini-projets avec des tests Luau." />
    <div className="exercise-bank-list">{logicProjects.map((project) => {
      const completed = progress.activities.some((activity) => activity.kind === 'project' && activity.id === project.id)
      return <Card as="article" className="exercise-bank-card" key={project.id}><div className="exercise-bank-meta"><Badge tone="violet">{project.xp} XP</Badge>{completed && <Badge tone="green">Terminé</Badge>}</div>
        <h2>{project.title}</h2><p>{project.description}</p><Button size="sm" onClick={() => navigate(`/projects/${project.id}`)}>Ouvrir le projet <Icon name="arrow" size={15} /></Button></Card>
    })}</div>
    {guide && <Card className="project-workbench"><h2>Projets dans Roblox Studio</h2><p>Consulte les étapes guidées pour réaliser les expériences complètes dans Studio.</p><Button onClick={() => navigate(`/lessons/${guide.id}`)}>Voir le guide</Button></Card>}
  </div>
}

function readDraft(project: LogicProject) {
  try { return localStore.getItem(`luau-academy.project-draft.${project.id}`) ?? project.starterCode } catch { return project.starterCode }
}

function ProjectWorkbench({ project, navigate }: { project: LogicProject; navigate: (to: string) => void }) {
  const [source, setSource] = useState(() => readDraft(project))
  const [result, setResult] = useState<LuauRunResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [solution, setSolution] = useState(false)
  const completed = readProgress().activities.some((activity) => activity.kind === 'project' && activity.id === project.id)

  function update(value: string) {
    setSource(value)
    setResult(null)
    setMessage('')
    try { localStore.setItem(`luau-academy.project-draft.${project.id}`, value) } catch { setMessage('Le brouillon ne peut pas être enregistré.') }
  }

  async function validate() {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const output = await testProject(project, source)
      setResult(output)
      if (projectPassed(project, output)) {
        const reward = recordValidatedProject(project.id)
        setMessage(reward.saved ? `Projet validé · +${reward.awarded} XP.` : 'Stockage indisponible, récompense non enregistrée.')
      } else setMessage(output.error ?? 'Certains tests ont échoué.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Validation indisponible.') }
    finally { setBusy(false) }
  }

  return <div className="content-page"><div className="back-link-row"><Button variant="ghost" onClick={() => navigate('/projects')}>← Projets</Button></div>
    <PageHeader eyebrow="MINI-PROJET LUAU" title={project.title} description={project.description} aside={<Badge tone={completed ? 'green' : 'violet'}>{completed ? 'Terminé' : `${project.xp} XP`}</Badge>} />
    <Card className="project-workbench"><h2>Consigne</h2><p>{project.task}</p>
      <label htmlFor="project-source">Module Luau</label>
      <textarea id="project-source" spellCheck={false} disabled={busy} value={source} onChange={(event) => update(event.target.value)} />
      <div className="playground-actions"><Button variant="primary" disabled={busy} onClick={() => void validate()}>{busy ? 'Validation…' : 'Tester le projet'}</Button>
        <Button onClick={() => setSolution((value) => !value)} aria-expanded={solution}>{solution ? 'Masquer la proposition' : 'Voir une proposition'}</Button></div>
      {message && <p role="status">{message}</p>}
      {result && <ul>{result.tests.map((test) => <li key={test.id}>{test.passed ? '✓' : '✗'} {test.message}</li>)}</ul>}
      {solution && <CodeBlock label="Proposition Luau" code={project.solution} />}
    </Card>
    <p className="learning-disclaimer">Les tests valident la logique du module sur cet appareil. Le projet complet dans Roblox Studio reste à réaliser séparément.</p>
  </div>
}

export function ProjectPage({ projectId, navigate }: { projectId: string; navigate: (to: string) => void }) {
  const project = logicProjects.find((item) => item.id === projectId)
  return project ? <ProjectWorkbench key={project.id} project={project} navigate={navigate} /> :
    <EmptyState icon="projects" title="Projet introuvable" detail="Ce mini-projet n’existe pas." action="Voir les projets" onAction={() => navigate('/projects')} />
}
