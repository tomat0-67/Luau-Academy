import { useState } from 'react'
import { Badge, Button, Card, Icon } from '../components/ui'
import { PlaygroundEditor } from '../editor/PlaygroundEditor'
import { tutorialCourse } from '../learning/course'
import { PageHeader } from './PageParts'

const draftKey = 'luau-academy.playground-draft'
const starter = '-- Écris ton code Luau ici\n'

function readDraft() {
  try { return window.localStorage.getItem(draftKey) ?? starter } catch { return starter }
}

export function PlaygroundPage() {
  const [initialValue, setInitialValue] = useState(readDraft)
  const [draft, setDraft] = useState(initialValue)
  const [revision, setRevision] = useState(0)
  const [message, setMessage] = useState('')

  function save() {
    try { window.localStorage.setItem(draftKey, draft); setMessage('Brouillon enregistré sur cet appareil.') }
    catch { setMessage('Le stockage local est indisponible. Le brouillon reste ouvert dans l’éditeur.') }
  }

  function reload() {
    const saved = readDraft()
    setInitialValue(saved)
    setDraft(saved)
    setRevision((value) => value + 1)
    setMessage('Brouillon enregistré chargé dans l’éditeur.')
  }

  return <div className="content-page"><PageHeader eyebrow="ÉDITEUR" title="Playground Luau" description="Écris un brouillon et conserve-le sur cet appareil." aside={<Badge tone="neutral">Édition seule</Badge>} />
    <Card className="playground-panel"><div className="card-heading"><div><span className="eyebrow">CODEMIRROR</span><h2>Brouillon Luau</h2></div><Icon name="code" /></div><PlaygroundEditor key={revision} initialValue={initialValue} onChange={(value) => { setDraft(value); setMessage('') }} /><div className="playground-actions"><Button variant="primary" onClick={save}>Enregistrer</Button><Button onClick={reload}>Recharger le brouillon enregistré</Button></div>{message && <p role="status">{message}</p>}</Card>
    <p className="learning-disclaimer">L’exécution Luau n’est pas encore intégrée. Pour tester un script Roblox, utilise Studio sur une plateforme prise en charge.</p>
  </div>
}

export function ProjectsPage({ navigate }: { navigate: (to: string) => void }) {
  const project = tutorialCourse.lessons.find((lesson) => lesson.id === 'projets-complets')
  if (!project) return null
  return <div className="content-page"><PageHeader eyebrow="PRATIQUE" title="Projets" description="Retrouve les projets guidés issus des parcours disponibles." />
    <Card className="catalog-course-card"><div className="catalog-course-top"><span className="course-symbol"><Icon name="projects" /></span><Badge tone="blue">Projet guidé</Badge></div><h2>{project.title}</h2><p>{project.objectives[0] ?? project.description}</p><div className="catalog-card-footer"><span><Icon name="book" size={15} /> {tutorialCourse.title}</span><Button variant="primary" onClick={() => navigate(`/lessons/${project.id}`)}>Ouvrir le projet<Icon name="arrow" size={16} /></Button></div></Card>
  </div>
}
