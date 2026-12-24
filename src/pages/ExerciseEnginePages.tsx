import { useState } from 'react'
import { Badge, Button, Card, CodeBlock, Icon } from '../components/ui'
import { exerciseBank } from '../exercises/bank'
import { validateExercise, type LuauTestRunner, type ValidationResult } from '../exercises/engine'
import { getEarnedExerciseXp, readExerciseHistory, recordAttempt } from '../exercises/history'
import { difficultyLabels, exerciseTypeLabels, isProgrammingExercise, type ExerciseAnswer } from '../exercises/model'
import { EmptyState, PageHeader } from './PageParts'
import './exercise-engine.css'

export function ExerciseBankPage({ navigate }: { navigate: (to: string) => void }) {
  const [difficulty, setDifficulty] = useState('all')
  const history = readExerciseHistory()
  const visible = exerciseBank.filter((exercise) => difficulty === 'all' || exercise.difficulty === difficulty)
  return <div className="content-page"><PageHeader eyebrow="PRATIQUE" title="Exercices" description="Entraîne-toi avec les exercices du moteur et retrouve tes résultats sur cet appareil." aside={<Badge tone="blue">{getEarnedExerciseXp()} XP gagnés</Badge>} />
    <div className="exercise-bank-toolbar"><label htmlFor="difficulty-filter">Difficulté</label><select id="difficulty-filter" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="all">Toutes</option>{Object.entries(difficultyLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></div>
    <div className="exercise-bank-list">{visible.map((exercise) => {
      const attempts = history.filter((attempt) => attempt.exerciseId === exercise.id)
      const passed = attempts.some((attempt) => attempt.status === 'passed')
      return <Card as="article" className="exercise-bank-card" key={exercise.id}><div className="exercise-bank-meta"><Badge tone="violet">{exerciseTypeLabels[exercise.type]}</Badge><Badge>{difficultyLabels[exercise.difficulty]}</Badge>{passed && <Badge tone="green"><Icon name="check" size={13} /> Terminé</Badge>}</div><h2>{exercise.title}</h2><p>{exercise.description}</p><div className="exercise-bank-footer"><span>{exercise.xp} XP · {attempts.length} tentative{attempts.length === 1 ? '' : 's'}</span><Button size="sm" onClick={() => navigate(`/exercises/${exercise.id}`)}>Ouvrir<Icon name="arrow" size={15} /></Button></div></Card>
    })}</div>
    <section className="exercise-history"><h2>Historique des résultats</h2>{history.length ? <ul>{[...history].reverse().map((attempt, index) => <li key={`${attempt.date}-${index}`}><div><strong>{exerciseBank.find((item) => item.id === attempt.exerciseId)?.title ?? attempt.exerciseId}</strong><span>{new Date(attempt.date).toLocaleString('fr-FR')}</span></div><Badge tone={attempt.status === 'passed' ? 'green' : 'neutral'}>{attempt.status === 'passed' ? `Réussi · +${attempt.xp} XP` : 'À revoir'}</Badge></li>)}</ul> : <p>Aucune tentative enregistrée pour le moment.</p>}</section>
  </div>
}

export function ExerciseEnginePage({ exerciseId, navigate, runner }: { exerciseId: string; navigate: (to: string) => void; runner?: LuauTestRunner }) {
  const exercise = exerciseBank.find((item) => item.id === exerciseId)
  const [choice, setChoice] = useState('')
  const [source, setSource] = useState(exercise && isProgrammingExercise(exercise) ? exercise.starterCode : '')
  const [hints, setHints] = useState(0)
  const [result, setResult] = useState<ValidationResult | null>(null)
  const [showCorrection, setShowCorrection] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')
  const [busy, setBusy] = useState(false)
  if (!exercise) return <div className="content-page"><EmptyState icon="exercise" title="Exercice introuvable" detail="Cet exercice ne figure pas dans le moteur." action="Voir les exercices" onAction={() => navigate('/exercises')} /></div>
  const programming = isProgrammingExercise(exercise)
  const attempts = readExerciseHistory().filter((attempt) => attempt.exerciseId === exercise.id).length

  async function submit() {
    if (!exercise || busy) return
    let answer: ExerciseAnswer
    if (programming) answer = { kind: 'code', source }
    else if (exercise.type === 'true-false') {
      if (!choice) return
      answer = { kind: 'boolean', value: choice === 'true' }
    } else {
      if (!choice) return
      answer = { kind: 'choice', optionId: choice }
    }
    setBusy(true)
    try {
      const validation = await validateExercise(exercise, answer, runner)
      setResult(validation)
      const recorded = recordAttempt(exercise, validation)
      setSavedMessage(recorded.saved && recorded.attempt ? `Tentative enregistrée${recorded.attempt.xp ? ` · +${recorded.attempt.xp} XP` : ''}.` : validation.status === 'unavailable' ? '' : 'Le stockage local est indisponible.')
    } finally { setBusy(false) }
  }

  return <div className="content-page"><div className="back-link-row"><Button variant="ghost" size="sm" onClick={() => navigate('/exercises')}>← Exercices</Button></div>
    <PageHeader eyebrow={exerciseTypeLabels[exercise.type].toLocaleUpperCase('fr')} title={exercise.title} description={exercise.description} aside={<Badge tone="violet">{difficultyLabels[exercise.difficulty]} · {exercise.xp} XP</Badge>} />
    <Card className="engine-exercise"><span className="eyebrow">ÉNONCÉ</span><p className="engine-statement">{exercise.statement}</p>
      {'code' in exercise && exercise.code && <CodeBlock code={exercise.code} />}
      {programming ? <><label className="engine-label" htmlFor="exercise-code">Ton code Luau</label><textarea id="exercise-code" className="engine-code-input" spellCheck={false} value={source} onChange={(event) => { setSource(event.target.value); setResult(null) }} />{!runner && <p className="runtime-note">La validation du code est disponible dans l’application de bureau ou mobile Tauri.</p>}</> : <fieldset className="engine-options"><legend>Ta réponse</legend>{(exercise.type === 'true-false' ? [{ id: 'true', label: 'Vrai' }, { id: 'false', label: 'Faux' }] : exercise.options).map((option) => <label key={option.id}><input type="radio" name="exercise-answer" value={option.id} checked={choice === option.id} onChange={() => { setChoice(option.id); setResult(null) }} /><span>{option.label}</span></label>)}</fieldset>}
      <div className="engine-actions"><Button variant="primary" disabled={(programming ? !runner : !choice) || busy} onClick={() => void submit()}>{busy ? 'Vérification…' : 'Vérifier la réponse'}</Button><Button disabled={hints >= exercise.hints.length} onClick={() => setHints((value) => value + 1)}>Indice suivant</Button><Button variant="ghost" aria-expanded={showCorrection} onClick={() => setShowCorrection((value) => !value)}>{showCorrection ? 'Masquer la correction' : 'Voir la correction'}</Button></div>
      <p className="engine-attempts">{attempts} tentative{attempts === 1 ? '' : 's'} enregistrée{attempts === 1 ? '' : 's'}</p>
      {result && <div className={`engine-feedback ${result.status}`} role="status"><strong>{result.status === 'passed' ? 'Réponse correcte' : 'À revoir'}</strong><p>{result.feedback}</p>{result.tests && <ul>{result.tests.map((test) => <li key={test.id}>{test.passed ? '✓' : '✗'} {test.message}</li>)}</ul>}{savedMessage && <small>{savedMessage}</small>}</div>}
      {hints > 0 && <div className="engine-hints"><h3>Indices</h3><ol>{exercise.hints.slice(0, hints).map((hint) => <li key={hint}>{hint}</li>)}</ol></div>}
      {showCorrection && <div className="engine-correction"><h3>Correction expliquée</h3><p>{exercise.explanation}</p><CodeBlock label="Correction" code={exercise.correction} /></div>}
    </Card>
  </div>
}
