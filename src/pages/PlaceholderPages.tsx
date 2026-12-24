import { Badge, Button, Card, Icon } from '../components/ui'
import { tutorialCourse } from '../learning/course'
import { PageHeader } from './PageParts'

export { PlaygroundPage } from './PlaygroundPage'

export function ProjectsPage({ navigate }: { navigate: (to: string) => void }) {
  const project = tutorialCourse.lessons.find((lesson) => lesson.id === 'projets-complets')
  if (!project) return null
  return <div className="content-page"><PageHeader eyebrow="PRATIQUE" title="Projets" description="Retrouve les projets guidés issus des parcours disponibles." />
    <Card className="catalog-course-card"><div className="catalog-course-top"><span className="course-symbol"><Icon name="projects" /></span><Badge tone="blue">Projet guidé</Badge></div><h2>{project.title}</h2><p>{project.objectives[0] ?? project.description}</p><div className="catalog-card-footer"><span><Icon name="book" size={15} /> {tutorialCourse.title}</span><Button variant="primary" onClick={() => navigate(`/lessons/${project.id}`)}>Ouvrir le projet<Icon name="arrow" size={16} /></Button></div></Card>
  </div>
}
