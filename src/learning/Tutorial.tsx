import { useEffect, useMemo, useState } from 'react'
import { Badge, Button, Card, CodeBlock, Field, Icon, ProgressBar } from '../components/ui'
import { tutorialCourse } from './course'
import { readCompletedLessonIds, readLegacyLessonIds, rememberLesson } from './progress'
import { validateLesson } from '../progression/store'
import { progressionConfig } from '../progression/config'

export function Tutorial({ initialLessonId, onLessonChange }: { initialLessonId?: string; onLessonChange?: (lessonId: string) => void }) {
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, tutorialCourse.lessons.findIndex((item) => item.id === initialLessonId)))
  const [completedLessons, setCompletedLessons] = useState<string[]>(readCompletedLessonIds)
  const [showSolution, setShowSolution] = useState(false)
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState<number | null>(null)
  const [quizMessage, setQuizMessage] = useState('')
  const lesson = tutorialCourse.lessons[activeIndex]
  useEffect(() => { rememberLesson(lesson.id) }, [lesson.id])
  const isCompleted = completedLessons.includes(lesson.id)
  const completionPercent = Math.round((completedLessons.length / tutorialCourse.lessons.length) * 100)
  const filteredLessons = useMemo(() => tutorialCourse.lessons.map((item, index) => ({ item, index })).filter(({ item }) => item.title.toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))), [query])

  function selectLesson(index: number) {
    setActiveIndex(index)
    setShowSolution(false)
    setAnswer(null)
    setQuizMessage('')
    onLessonChange?.(tutorialCourse.lessons[index].id)
  }

  function submitQuiz() {
    if (answer === null) return
    const result = validateLesson(lesson.id, answer)
    if (!result.correct) { setQuizMessage('Réponse incorrecte. Essaie une autre réponse.'); return }
    if (!result.saved) { setQuizMessage('Le stockage local est indisponible. Réessaie.'); return }
    setCompletedLessons(readCompletedLessonIds())
    setQuizMessage(`Leçon validée · +${result.awarded} XP. ${lesson.quiz.explanation}`)
  }

  return <section aria-label="Tutoriel Luau" className="tutorial-page">
    <header className="learn-heading">
      <div><span className="eyebrow">PARCOURS GUIDÉ · {tutorialCourse.level.toLocaleUpperCase('fr')}</span><h1>Du premier script à votre prochain jeu Roblox.</h1><p>Apprends les bases de Luau en construisant, une étape à la fois.</p></div>
      <Badge tone="green"><span className="online-dot" /> Disponible hors ligne</Badge>
    </header>

    <div className="tutorial-title-row"><div><h2>{tutorialCourse.title}</h2><p>{tutorialCourse.description}</p></div><div className="tutorial-duration"><Icon name="clock" size={16} /><span>{tutorialCourse.lessons.length} leçons · environ {tutorialCourse.estimatedMinutes} minutes</span></div></div>

    <div className="tutorial-layout">
      <Card as="aside" className="lesson-sidebar" aria-label="Navigation du cours">
        <div className="lesson-progress-head"><div><span className="eyebrow">TA PROGRESSION</span><strong>{completedLessons.length}<span>/{tutorialCourse.lessons.length}</span></strong></div><span className="progress-percent">{completionPercent}%</span></div>
        <ProgressBar label={`Progression du tutoriel : ${completionPercent}%`} value={completionPercent} />
        <Field id="lesson-search" label="Rechercher une leçon" className="lesson-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex. variables" />
        <nav aria-label="Leçons du tutoriel" className="lesson-list">
          {filteredLessons.map(({ item, index }) => {
            const selected = index === activeIndex
            const done = completedLessons.includes(item.id)
            return <button key={item.id} aria-current={selected ? 'step' : undefined} className={`lesson-link ${selected ? 'is-current' : ''}`} onClick={() => selectLesson(index)} type="button">
              <span className={`lesson-number ${done ? 'is-done' : ''}`}>{done ? <Icon name="check" size={14} /> : String(index + 1).padStart(2, '0')}</span><span className="lesson-link-title">{item.title}</span><Icon className="lesson-chevron" name="chevron" size={15} />
            </button>
          })}
          {filteredLessons.length === 0 && <p className="empty-filter">Aucune leçon ne correspond à cette recherche.</p>}
        </nav>
        <div className="sidebar-course-note"><span className="course-note-icon"><Icon name="spark" size={15} /></span><p>Avance à ton rythme. Ta progression reste sur cet appareil.</p></div>
      </Card>

      <article aria-labelledby="lesson-title" className="lesson-article">
        <div className="lesson-topline"><Badge tone="blue">LEÇON {String(activeIndex + 1).padStart(2, '0')} <span>/ {String(tutorialCourse.lessons.length).padStart(2, '0')}</span></Badge>{isCompleted && <Badge tone="green"><Icon name="check" size={13} /> Terminée</Badge>}</div>
        <h2 id="lesson-title">{lesson.title}</h2>
        <p className="lesson-objective"><Icon name="spark" size={16} /> {lesson.objectives.join(' · ')}</p>

        <div className="lesson-body">
          <div className="lesson-explanation">{lesson.explanations.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          {lesson.steps && <section className="lesson-steps" aria-label="Étapes pratiques"><h3><span className="step-icon"><Icon name="projects" size={17} /></span>À faire dans Roblox Studio</h3><ol>{lesson.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>}
          <CodeBlock code={lesson.code} />
          <section className="exercise-panel" aria-label="Exercice de la leçon"><div className="exercise-heading"><span className="exercise-icon"><Icon name="exercise" /></span><div><span className="eyebrow">À TOI D’ESSAYER</span><h3>Petit exercice</h3></div></div><p>{lesson.exercise.prompt}</p><Button variant="secondary" size="sm" aria-expanded={showSolution} onClick={() => setShowSolution((visible) => !visible)}>{showSolution ? 'Masquer une proposition' : 'Afficher une proposition'}</Button>{showSolution && <CodeBlock code={lesson.exercise.solution} label="Proposition de correction" />}</section>
          <section className="lesson-quiz" aria-label="Quiz de validation">
            <h3>Quiz de validation</h3>
            {readLegacyLessonIds().includes(lesson.id) && !isCompleted && <p>Cette ancienne leçon marquée comme terminée peut être validée par le quiz pour gagner ses XP.</p>}
            <fieldset><legend>{lesson.quiz.question}</legend>
              {lesson.quiz.choices.map((choice, index) => <label key={choice}><input type="radio" name="lesson-quiz" checked={answer === index} onChange={() => { setAnswer(index); setQuizMessage('') }} /> {choice}</label>)}
            </fieldset>
            <Button variant="primary" disabled={answer === null || isCompleted} onClick={submitQuiz}>Valider la leçon · {progressionConfig.lessonXp} XP</Button>
            {quizMessage && <p role="status">{quizMessage}</p>}
          </section>
          {lesson.nextLesson && <p className="lesson-next"><strong>Pour continuer</strong><span>{lesson.nextLesson}</span></p>}
        </div>

        <footer className="lesson-actions"><Button disabled={activeIndex === 0} onClick={() => selectLesson(activeIndex - 1)}><span className="previous-arrow">←</span> Précédent</Button><div className="lesson-actions-end">{isCompleted && <Badge tone="green"><Icon name="check" size={17} /> Terminée</Badge>}<Button variant="primary" disabled={activeIndex === tutorialCourse.lessons.length - 1} onClick={() => selectLesson(activeIndex + 1)}>Suivant <Icon name="arrow" size={17} /></Button></div></footer>
      </article>
    </div>
    <p className="learning-disclaimer">Les exemples liés à Roblox sont à tester dans Studio. Le Playground exécute du Luau et une simulation partielle.</p>
  </section>
}
