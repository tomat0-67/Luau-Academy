import { useMemo, useState } from 'react'
import { Badge, Button, Card, CodeBlock, Field, Icon, ProgressBar } from '../components/ui'
import { tutorialCourse } from './course'

const storageKey = `luau-academy.completed.${tutorialCourse.id}`
const lessonIds = new Set(tutorialCourse.lessons.map((lesson) => lesson.id))

function readCompletedLessons(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value)
      ? [...new Set(value.filter((entry): entry is string => typeof entry === 'string' && lessonIds.has(entry)))]
      : []
  } catch {
    return []
  }
}

export function Tutorial() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [completedLessons, setCompletedLessons] = useState<string[]>(readCompletedLessons)
  const [showSolution, setShowSolution] = useState(false)
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null)
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [query, setQuery] = useState('')
  const lesson = tutorialCourse.lessons[activeIndex]
  const isCompleted = completedLessons.includes(lesson.id)
  const completionPercent = Math.round((completedLessons.length / tutorialCourse.lessons.length) * 100)
  const filteredLessons = useMemo(() => tutorialCourse.lessons
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => `${item.title} ${item.phase}`.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))), [query])
  const lessonGroups = useMemo(() => {
    const groups = new Map<string, typeof filteredLessons>()
    for (const entry of filteredLessons) {
      const group = groups.get(entry.item.phase) ?? []
      group.push(entry)
      groups.set(entry.item.phase, group)
    }
    return [...groups.entries()]
  }, [filteredLessons])
  const nextLesson = lesson.nextLessonId
    ? tutorialCourse.lessons.find((item) => item.id === lesson.nextLessonId)
    : undefined

  function selectLesson(index: number) {
    setActiveIndex(index)
    setShowSolution(false)
    setQuizAnswer(null)
    setQuizSubmitted(false)
  }

  function toggleCompleted() {
    const next = isCompleted
      ? completedLessons.filter((lessonId) => lessonId !== lesson.id)
      : [...completedLessons, lesson.id]
    setCompletedLessons(next)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // The lesson still works if the webview blocks local storage.
    }
  }

  return <section aria-label="Tutoriel Luau" className="tutorial-page">
    <header className="learn-heading">
      <div><span className="eyebrow">PARCOURS GUIDÉ · {tutorialCourse.level.toLocaleUpperCase('fr')}</span><h1>Du premier script à votre prochain jeu.</h1><p>Un cursus progressif pour apprendre Luau et construire dans Roblox Studio.</p></div>
      <Badge tone="green"><span className="online-dot" /> Disponible hors ligne</Badge>
    </header>

    <div className="tutorial-title-row"><div><h2>{tutorialCourse.title}</h2><p>{tutorialCourse.description}</p></div><div className="tutorial-duration"><Icon name="clock" size={16} /><span>{tutorialCourse.lessons.length} modules · environ {tutorialCourse.estimatedMinutes} minutes</span></div></div>

    <div className="tutorial-layout">
      <Card as="aside" className="lesson-sidebar" aria-label="Navigation du cours">
        <div className="lesson-progress-head"><div><span className="eyebrow">TA PROGRESSION</span><strong>{completedLessons.length}<span>/{tutorialCourse.lessons.length}</span></strong></div><span className="progress-percent">{completionPercent}%</span></div>
        <ProgressBar label={`Progression du tutoriel : ${completionPercent}%`} value={completionPercent} />
        <Field id="lesson-search" label="Rechercher un module" className="lesson-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex. variables" />
        <nav aria-label="Modules du tutoriel" className="lesson-list">
          {lessonGroups.map(([phase, entries]) => <div className="lesson-group" key={phase}>
            <h3 className="lesson-group-title">{phase}</h3>
            {entries.map(({ item, index }) => {
              const selected = index === activeIndex
              const done = completedLessons.includes(item.id)
              return <button key={item.id} aria-current={selected ? 'step' : undefined} className={`lesson-link ${selected ? 'is-current' : ''}`} onClick={() => selectLesson(index)} type="button">
                <span className={`lesson-number ${done ? 'is-done' : ''}`}>{done ? <Icon name="check" size={14} /> : String(item.order).padStart(2, '0')}</span><span className="lesson-link-title">{item.title}</span><Icon className="lesson-chevron" name="chevron" size={15} />
              </button>
            })}
          </div>)}
          {filteredLessons.length === 0 && <p className="empty-filter">Aucun module ne correspond à cette recherche.</p>}
        </nav>
        <div className="sidebar-course-note"><span className="course-note-icon"><Icon name="spark" size={15} /></span><p>Avance à ton rythme. Ta progression reste sur cet appareil.</p></div>
      </Card>

      <article aria-labelledby="lesson-title" className="lesson-article">
        <div className="lesson-topline"><Badge tone="blue">MODULE {String(lesson.order).padStart(2, '0')} <span>/ {String(tutorialCourse.lessons.length).padStart(2, '0')}</span></Badge>{isCompleted && <Badge tone="green"><Icon name="check" size={13} /> Terminé</Badge>}</div>
        <h2 id="lesson-title">{lesson.title}</h2>
        <p className="lesson-description">{lesson.description}</p>
        <p className="lesson-objective"><Icon name="spark" size={16} /> {lesson.prerequisite}</p>

        <div className="lesson-body">
          <section className="lesson-objectives" aria-label="Objectifs pédagogiques"><h3>À la fin de ce module, tu sauras</h3><ul>{lesson.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul></section>
          <div className="lesson-explanation">{lesson.explanations.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          {lesson.steps && <section className="lesson-steps" aria-label="Étapes pratiques"><h3><span className="step-icon"><Icon name="projects" size={17} /></span>À faire dans Roblox Studio</h3><ol>{lesson.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>}
          {lesson.projects && <section className="lesson-projects" aria-label="Projets de fin de parcours"><h3>Choisis ton projet</h3><div className="project-choice-grid">{lesson.projects.map((project) => <article className="project-choice" key={project.title}><h4>{project.title}</h4><p>{project.description}</p><ol>{project.milestones.map((milestone) => <li key={milestone}>{milestone}</li>)}</ol></article>)}</div></section>}
          <CodeBlock code={lesson.code} />
          <section className="line-explanations" aria-label="Explication du code ligne par ligne"><h3>Explication ligne par ligne</h3><ol>{lesson.code.split('\n').map((line, index) => <li key={`${index}-${line}`}><code>{line}</code><span>{lesson.lineByLine[index]}</span></li>)}</ol></section>
          {lesson.additionalExamples?.map((example) => <section className="lesson-example" key={example.label} aria-label={example.label}><h3>{example.label}</h3><CodeBlock code={example.code} label={example.label} /><ol className="example-line-list">{example.code.split('\n').map((line, index) => <li key={`${index}-${line}`}><code>{line}</code><span>{example.lineByLine[index]}</span></li>)}</ol></section>)}
          <section className="exercise-panel" aria-label="Exercice du module"><div className="exercise-heading"><span className="exercise-icon"><Icon name="exercise" /></span><div><span className="eyebrow">À TOI D’ESSAYER</span><h3>Exercice</h3></div></div><p>{lesson.exercise.prompt}</p><Button variant="secondary" size="sm" aria-expanded={showSolution} onClick={() => setShowSolution((visible) => !visible)}>{showSolution ? 'Masquer la correction' : 'Afficher la correction'}</Button>{showSolution && <CodeBlock code={lesson.exercise.solution} label="Proposition de correction" />}</section>
          <section className="quiz-panel" aria-label="Quiz du module"><div className="quiz-heading"><span className="eyebrow">VÉRIFIE TA COMPRÉHENSION</span><h3>Quiz</h3></div><fieldset><legend>{lesson.quiz.question}</legend>{lesson.quiz.choices.map((choice, index) => <label className={`quiz-choice ${quizAnswer === index ? 'is-selected' : ''}`} key={choice}><input type="radio" name={`quiz-${lesson.id}`} value={index} checked={quizAnswer === index} onChange={() => { setQuizAnswer(index); setQuizSubmitted(false) }} /><span>{choice}</span></label>)}</fieldset><Button disabled={quizAnswer === null} size="sm" onClick={() => setQuizSubmitted(true)}>Vérifier ma réponse</Button>{quizSubmitted && quizAnswer !== null && <p className={`quiz-feedback ${quizAnswer === lesson.quiz.answerIndex ? 'is-correct' : 'is-incorrect'}`} role="status"><strong>{quizAnswer === lesson.quiz.answerIndex ? 'Bonne réponse.' : 'Pas encore.'}</strong> {lesson.quiz.explanation}</p>}</section>
          <section className="lesson-summary" aria-label="Résumé du module"><h3>Résumé</h3><p>{lesson.summary}</p></section>
          <section className="lesson-sources" aria-label="Documentation officielle"><h3>Documentation officielle</h3><ul>{lesson.sources.map((source) => <li key={source.url}><a href={source.url} rel="noreferrer" target="_blank">{source.label}<span aria-hidden="true"> ↗</span></a></li>)}</ul></section>
          <p className="lesson-next"><strong>{nextLesson ? `Module suivant · ${String(nextLesson.order).padStart(2, '0')} — ${nextLesson.title}` : 'Parcours terminé'}</strong><span>{lesson.nextLesson}</span></p>
        </div>

        <footer className="lesson-actions"><Button disabled={activeIndex === 0} onClick={() => selectLesson(activeIndex - 1)}><span className="previous-arrow">←</span> Précédent</Button><div className="lesson-actions-end"><Button variant={isCompleted ? 'secondary' : 'ghost'} aria-pressed={isCompleted} onClick={toggleCompleted}>{isCompleted ? <><Icon name="check" size={17} /> Terminé</> : 'Marquer comme terminé'} </Button><Button variant="primary" disabled={activeIndex === tutorialCourse.lessons.length - 1} onClick={() => selectLesson(activeIndex + 1)}>Suivant <Icon name="arrow" size={17} /></Button></div></footer>
      </article>
    </div>
    <p className="learning-disclaimer">Les exemples Luau sont à tester dans Roblox Studio. Luau Academy explique le code mais ne l’exécute pas.</p>
  </section>
}
