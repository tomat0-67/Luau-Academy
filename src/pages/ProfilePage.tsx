import { useState, type FormEvent } from 'react'
import { Badge, Button, Card, Field, Icon } from '../components/ui'
import { tutorialCourse } from '../learning/course'
import { readCompletedLessonIds } from '../learning/progress'
import { writeProfileName } from '../progression/profile'
import { EmptyState, PageHeader } from './PageParts'

export function ProfilePage({ displayName, onDisplayNameChange }: { displayName: string; onDisplayNameChange: (name: string) => void }) {
  const [name, setName] = useState(displayName === 'apprenant' ? '' : displayName)
  const [message, setMessage] = useState('')
  const completedCount = readCompletedLessonIds().length
  const completion = Math.round((completedCount / tutorialCourse.lessons.length) * 100)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim().slice(0, 32)
    if (!trimmed) { setMessage('Saisis un nom avant d’enregistrer.'); return }
    if (!writeProfileName(trimmed)) { setMessage('Le stockage local est indisponible; le nom n’a pas été enregistré.'); return }
    onDisplayNameChange(trimmed)
    setMessage('Nom enregistré sur cet appareil.')
  }

  return <div className="content-page"><PageHeader eyebrow="PROFIL LOCAL" title="Profil" description="Aucun compte n’est connecté. Ce nom reste uniquement sur cet appareil." aside={<Badge tone="neutral">Local</Badge>} />
    <div className="profile-grid"><Card as="section" className="profile-card"><div className="profile-avatar" aria-hidden="true">{displayName.slice(0, 1).toLocaleUpperCase('fr')}</div><div><span className="eyebrow">NOM AFFICHÉ</span><h2>{displayName}</h2><p>Profil hors ligne</p></div></Card><Card as="section" className="profile-progress"><span className="eyebrow">PARCOURS LUAU FONDAMENTAL</span><div className="profile-progress-numbers"><strong>{completedCount}<span>/{tutorialCourse.lessons.length}</span></strong><Badge tone="blue">{completion}%</Badge></div><p>Leçons terminées sur cet appareil</p></Card></div>
    <Card as="section" className="profile-edit"><span className="eyebrow">PERSONNALISATION</span><h2>Nom affiché</h2><p>Ce nom sert à personnaliser le tableau de bord. Il ne crée pas de compte.</p><form onSubmit={submit}><Field id="profile-name" label="Ton nom" maxLength={32} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex. Alex" autoComplete="nickname" /><Button variant="primary" type="submit">Enregistrer<Icon name="check" size={16} /></Button></form>{message && <p className="profile-message" role="status">{message}</p>}</Card>
    {completedCount === 0 && <div className="profile-empty-progress"><EmptyState icon="book" title="Le parcours n’a pas commencé" detail="Les leçons terminées apparaîtront ici au fur et à mesure." /></div>}
  </div>
}
