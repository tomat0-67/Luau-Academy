import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { parseRoute } from './router'

describe('navigation de l’application', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  function navigateFromSidebar(label: string) {
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Sections' })).getByRole('button', { name: label }))
  }

  it('affiche le dashboard et distingue les données de démonstration', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Bonjour, apprenant.' })).toBeInTheDocument()
    expect(screen.getByLabelText('À propos des données de démonstration')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Prochaine leçon recommandée' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir la leçon' }))
    expect(await screen.findByRole('heading', { name: 'Préparer son environnement' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/lessons/preparer-studio')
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
    expect(await screen.findByRole('heading', { name: 'Préparer son environnement' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }))
    expect(await screen.findByRole('heading', { name: 'Variables et valeurs' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Marquer comme terminée' }))
    expect(JSON.parse(window.localStorage.getItem('luau-academy.completed.luau-fondamentaux') ?? '[]')).toContain('variables-et-valeurs')
    navigateFromSidebar('Succès')
    expect(await screen.findByRole('heading', { name: 'Première leçon' })).toBeInTheDocument()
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
    expect(await screen.findByRole('heading', { name: 'Projet final : une plaque piège' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le projet' }))
    expect(await screen.findByRole('heading', { name: 'Projet final : une plaque piège' })).toBeInTheDocument()
    navigateFromSidebar('Playground')
    expect(await screen.findByRole('heading', { name: 'Playground Luau' })).toBeInTheDocument()
    window.history.pushState(null, '', '/inconnue')
    fireEvent.popState(window)
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
    expect(parseRoute('/lessons/%')).toEqual({ page: 'lesson', lessonId: '' })
  })

  it('reprend la dernière leçon ouverte et suit l’historique', async () => {
    window.history.replaceState(null, '', '/lessons/variables-et-valeurs')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Variables et valeurs' })).toBeInTheDocument()
    navigateFromSidebar('Dashboard')
    expect(await screen.findByText('Variables et valeurs')).toBeInTheDocument()
    window.history.replaceState(null, '', '/lessons/variables-et-valeurs')
    fireEvent.popState(window)
    expect(await screen.findByRole('heading', { name: 'Variables et valeurs' })).toBeInTheDocument()
  })
})
