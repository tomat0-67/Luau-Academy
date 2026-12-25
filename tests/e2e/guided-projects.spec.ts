import { expect, test } from '@playwright/test'

test('filtre les projets et conserve la préparation', async ({ page }) => {
  await page.goto('/projects')
  await page.getByLabel('Difficulté').selectOption('advanced')
  await expect(page.getByRole('heading', { name: 'Système de sauvegarde' })).toBeVisible()
  await page.getByLabel('Rechercher').fill('sauvegarde')
  await page.getByRole('button', { name: 'Ouvrir le projet' }).first().click()
  await page.getByLabel('J’ai préparé la scène').check()
  await page.getByRole('button', { name: 'Voir le code de liaison' }).click()
  await expect(page.getByText('Résultat attendu', { exact: false })).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('J’ai préparé la scène')).toBeChecked()
})

test('valide une fonction guidée avec le runtime Luau', async ({ page }) => {
  await page.goto('/projects/roblox-premier-script')
  await page.getByLabel('J’ai préparé la scène').check()
  await page.getByLabel('Éditeur Luau').fill('local function greet(name) return "Bonjour, " .. name end return greet')
  await page.getByRole('button', { name: 'Tester le projet' }).click()
  await expect(page.getByText('Tests Luau réussis.', { exact: true })).toBeVisible({ timeout: 20000 })
  await page.getByRole('button', { name: 'Confirmer la vérification dans Studio' }).click()
  await expect(page.getByRole('status')).toContainText('Projet terminé')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Projet terminé' })).toBeDisabled()
})

test('les propositions sont exécutables dans le runtime web', async ({ page }) => {
  test.setTimeout(120000)
  await page.goto('/')
  const failures = await page.evaluate(async () => {
    const catalogPath = '/src/projects/catalog.ts'
    const validationPath = '/src/projects/validate.ts'
    const { guidedProjects } = await import(/* @vite-ignore */ catalogPath)
    const { testProject, projectPassed } = await import(/* @vite-ignore */ validationPath)
    const failed: string[] = []
    for (const project of guidedProjects) {
      const result = await testProject(project, project.solution)
      if (!projectPassed(project, result)) failed.push(project.id + ': ' + JSON.stringify(result))
    }
    return failed
  })
  expect(failures).toEqual([])
})
