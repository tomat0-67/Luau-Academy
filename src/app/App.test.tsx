import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { parseRoute } from './router'
import { tutorialCourse } from '../learning/course'
import { readProgress } from '../progression/store'

describe('navigation de l’application', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  function navigateFromSidebar(label: string) {
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Sections' })).getByRole('button', { name: label }))
  }

  it('affiche le dashboard et les statistiques locales', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Bonjour, apprenant.' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Statistiques d’apprentissage' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Prochaine leçon recommandée' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir la leçon' }))
    expect(await screen.findByRole('heading', { name: 'Introduction à la programmation' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/lessons/introduction-programmation')
  })

  it('parcourt le catalogue, le cours et les leçons et conserve la progression', async () => {
    render(<App />)
    navigateFromSidebar('Cours')
    expect(await screen.findByRole('heading', { name: 'Catalogue des cours' })).toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Rechercher un cours' }), { target: { value: 'absent' } })
    expect(screen.getByRole('heading', { name: 'Aucun cours trouvé' })).toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Rechercher un cours' }), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Voir le cours' }))
    expect(await screen.findByRole('heading', { name: 'Leçons' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }))
    expect(await screen.findByRole('heading', { name: 'Introduction à la programmation' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }))
    expect(await screen.findByRole('heading', { name: 'Découverte de Luau' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }))
    expect(await screen.findByRole('heading', { name: 'Variables et constantes' })).toBeInTheDocument()
    const lesson = tutorialCourse.lessons.find((item) => item.id === 'variables-constantes')!
    fireEvent.click(screen.getByRole('radio', { name: lesson.quiz.choices[lesson.quiz.answerIndex] }))
    fireEvent.click(screen.getByRole('button', { name: /Valider la leçon/ }))
    expect(readProgress().activities).toContainEqual(expect.objectContaining({ kind: 'lesson', id: lesson.id }))
    navigateFromSidebar('Succès')
    expect(await screen.findByRole('heading', { name: 'Première leçon' })).toBeInTheDocument()
    expect(screen.getByText('1 / 7 débloqués')).toBeInTheDocument()
  })

  it('valide un exercice, affiche les indices et conserve les XP', async () => {
    render(<App />)
    navigateFromSidebar('Exercices')
    expect(await screen.findByRole('heading', { name: 'Exercices' })).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Ouvrir' })[0])
    expect(await screen.findByRole('heading', { name: 'Une variable locale' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Indice suivant' }))
    expect(screen.getByText('Cherche le mot qui indique une portée locale.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'local score = 10' }))
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier la réponse' }))
    expect(await screen.findByText('Réponse correcte')).toBeInTheDocument()
    expect(screen.getByText(/Tentative enregistrée · \+10 XP/)).toBeInTheDocument()
  })

  it('enregistre le profil et ouvre les paramètres', async () => {
    render(<App />)
    navigateFromSidebar('Profil')
    fireEvent.change(await screen.findByRole('textbox', { name: 'Ton nom' }), { target: { value: 'Alex' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    navigateFromSidebar('Dashboard')
    expect(await screen.findByRole('heading', { name: 'Bonjour, Alex.' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Paramètres' }))
    expect(await screen.findByRole('heading', { name: 'Paramètres' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Clair' }))
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('ouvre les pages de pratique et gère une adresse inconnue', async () => {
    render(<App />)
    navigateFromSidebar('Projets')
    expect(await screen.findByRole('heading', { name: 'Logique de checkpoints' })).toBeInTheDocument()
    const card = screen.getByRole('heading', { name: 'Logique de checkpoints' }).closest('article')!
    fireEvent.click(within(card).getByRole('button', { name: 'Ouvrir le projet' }))
    expect(await screen.findByRole('heading', { name: 'Logique de checkpoints' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tester le projet' })).toBeInTheDocument()
    navigateFromSidebar('Playground')
    expect(await screen.findByRole('heading', { name: 'Playground Luau' })).toBeInTheDocument()
    window.history.pushState(null, '', '/inconnue')
    fireEvent.popState(window)
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
    expect(parseRoute('/lessons/%')).toEqual({ page: 'lesson', lessonId: '' })
  })

  it('reprend la dernière leçon ouverte et suit l’historique', async () => {
    window.history.replaceState(null, '', '/lessons/variables-constantes')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Variables et constantes' })).toBeInTheDocument()
    navigateFromSidebar('Dashboard')
    expect(await screen.findByText('Variables et constantes')).toBeInTheDocument()
    window.history.replaceState(null, '', '/lessons/variables-constantes')
    fireEvent.popState(window)
    expect(await screen.findByRole('heading', { name: 'Variables et constantes' })).toBeInTheDocument()
  })

  it('affiche l’énoncé et la correction d’un exercice de leçon', async () => {
    window.history.replaceState(null, '', '/exercises/introduction-programmation')
    render(<App />)
    expect(await screen.findByText(/Écris trois instructions print/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Afficher une proposition' }))
    expect(screen.getByText(/print\("Départ"\)/)).toBeInTheDocument()
  })
})
