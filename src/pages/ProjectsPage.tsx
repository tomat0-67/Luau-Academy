import { localStore } from '../storage/local'
import { useState } from 'react'
import { Badge, Button, Card, CodeBlock, Icon } from '../components/ui'
import { tutorialCourse } from '../learning/course'
import { guidedProjects, logicProjects, type LogicProject } from '../projects/catalog'
import { difficultyLabels } from '../exercises/model'
import { readGuideProgress } from '../projects/guideProgress'
import { GuidedProjectPage } from './GuidedProjectPage'
import { projectPassed, testProject } from '../projects/validate'
import { readProgress, recordValidatedProject } from '../progression/store'
import type { LuauRunResult } from '../exercises/engine'
import { EmptyState, PageHeader } from './PageParts'

export function ProjectsPage({ navigate }: { navigate: (to: string) => void }) {
  const progress = readProgress()
  const guide = tutorialCourse.lessons.find((lesson) => lesson.id === 'projets-complets')
  const [difficulty, setDifficulty] = useState('all')
  const [search, setSearch] = useState('')
  const visible = guidedProjects.filter((project) => (difficulty === 'all' || project.difficulty === difficulty) &&
    `${project.title} ${project.description}`.toLocaleLowerCase('fr').includes(search.trim().toLocaleLowerCase('fr')))
  return <div className="content-page"><PageHeader eyebrow="PRATIQUE" title="Projets" description="Construis un système dans Roblox Studio, étape par étape." />
    <div className="guide-filters"><label>Rechercher <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nom du projet" /></label>
      <label>Difficulté <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
        <option value="all">Toutes</option><option value="beginner">Débutant</option><option value="intermediate">Intermédiaire</option><option value="advanced">Avancé</option>
      </select></label></div>
    {visible.length === 0 && <p role="status">Aucun projet ne correspond à ces filtres.</p>}
    {(['beginner', 'intermediate', 'advanced'] as const).map((level) => {
      const projects = visible.filter((project) => project.difficulty === level)
      if (!projects.length) return null
      return <section key={level}><h2 className="guide-group-title">{difficultyLabels[level]}</h2><div className="exercise-bank-list">{projects.map((project) => {
        const completed = progress.activities.some((activity) => activity.kind === 'project' && activity.id === project.id)
        const started = readGuideProgress(project.id).setup || !!localStore.getItem(`luau-academy.project-draft.${project.id}`)
        return <Card as="article" className="exercise-bank-card" key={project.id}><div className="exercise-bank-meta"><Badge tone="violet">{project.minutes} min</Badge>
          {completed ? <Badge tone="green">Terminé</Badge> : started ? <Badge tone="blue">En cours</Badge> : null}</div>
          <h3>{project.title}</h3><p>{project.description}</p><Button size="sm" onClick={() => navigate(`/projects/${project.id}`)}>{started || completed ? 'Reprendre' : 'Ouvrir le projet'} <Icon name="arrow" size={15} /></Button></Card>
      })}</div></section>
    })}
    <section><h2 className="guide-group-title">Mini-projets de logique</h2><div className="exercise-bank-list">{logicProjects.filter((project) => !guidedProjects.some((g) => g.id === project.id)).map((project) => {
      const completed = progress.activities.some((activity) => activity.kind === 'project' && activity.id === project.id)
      return <Card as="article" className="exercise-bank-card" key={project.id}><div className="exercise-bank-meta"><Badge tone="violet">{project.xp} XP</Badge>{completed && <Badge tone="green">Terminé</Badge>}</div>
        <h3>{project.title}</h3><p>{project.description}</p><Button size="sm" onClick={() => navigate(`/projects/${project.id}`)}>Ouvrir le projet <Icon name="arrow" size={15} /></Button></Card>
    })}</div></section>
    {guide && <Card className="project-workbench"><h2>Parcours de cours</h2><p>Retrouve la leçon consacrée aux projets.</p><Button onClick={() => navigate(`/lessons/${guide.id}`)}>Voir la leçon</Button></Card>}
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
  const guided = guidedProjects.find((item) => item.id === projectId)
  if (guided) return <GuidedProjectPage key={guided.id} project={guided} navigate={navigate} />
  const project = logicProjects.find((item) => item.id === projectId)
  return project ? <ProjectWorkbench key={project.id} project={project} navigate={navigate} /> :
    <EmptyState icon="projects" title="Projet introuvable" detail="Ce mini-projet n’existe pas." action="Voir les projets" onAction={() => navigate('/projects')} />
}
