import { expect, test } from '@playwright/test'

test('valide un mini-projet Luau et conserve les XP sans doublon', async ({ page }) => {
  await page.goto('/projects/checkpoints')
  await page.getByRole('button', { name: 'Tester le projet' }).click()
  await expect(page.getByRole('status')).toContainText('Certains tests ont échoué', { timeout: 20000 })
  await page.getByLabel('Module Luau').fill(`local function advanceCheckpoint(current, touched)
    if current < 3 and touched == current + 1 then return current + 1 end
    return current
end
return advanceCheckpoint`)
  await page.getByRole('button', { name: 'Tester le projet' }).click()
  await expect(page.getByRole('status')).toContainText('Projet validé · +100 XP', { timeout: 20000 })
  await page.getByRole('button', { name: 'Tester le projet' }).click()
  await expect(page.getByRole('status')).toContainText('Projet validé · +0 XP', { timeout: 20000 })
  await page.goto('/')
  const stats = page.getByRole('region', { name: 'Statistiques d’apprentissage' })
  await expect(stats).toContainText('100')
  await expect(stats).toContainText('Projets terminés')
  await page.getByLabel('Objectif en minutes').fill('35')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await page.reload()
  await expect(page.getByLabel('Objectif en minutes')).toHaveValue('35')
})
