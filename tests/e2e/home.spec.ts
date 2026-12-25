import { expect, test } from '@playwright/test'

test('navigates from the dashboard through the course and lesson', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Bonjour, apprenant.' })).toBeVisible()
  await page.getByRole('button', { name: 'Ouvrir la leçon' }).click()
  await expect(page.getByRole('heading', { name: 'Introduction à la programmation' })).toBeVisible()
  await page.getByRole('button', { name: 'Suivant' }).click()
  await expect(page.getByRole('heading', { name: 'Découverte de Luau' })).toBeVisible()
  await page.getByRole('radio', { name: 'Luau', exact: true }).check()
  await page.getByRole('button', { name: /Valider la leçon/ }).click()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Introduction à la programmation' })).toBeVisible()
})

test('opens the catalog and handles unknown routes', async ({ page }) => {
  await page.goto('/courses')
  await expect(page.getByRole('heading', { name: 'Catalogue des cours' })).toBeVisible()
  await page.getByRole('button', { name: 'Voir le cours' }).click()
  await expect(page.getByRole('heading', { name: 'Leçons' })).toBeVisible()
  await page.goto('/adresse-inconnue')
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour au dashboard' }).click()
  await expect(page.getByRole('heading', { name: 'Bonjour, apprenant.' })).toBeVisible()
})

test('uses the mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Navigation mobile' })
  await nav.getByRole('button', { name: 'Exercices' }).click()
  await expect(page.getByRole('heading', { name: 'Exercices' })).toBeVisible()
  await nav.getByRole('button', { name: 'Plus' }).click()
  await nav.getByRole('menuitem', { name: 'Paramètres' }).click()
  await expect(page.getByRole('heading', { name: 'Paramètres' })).toBeVisible()
})
