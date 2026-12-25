import { expect, test, devices } from '@playwright/test'

test.use({ ...devices['Pixel 7'], viewport: { width: 915, height: 412 } })

test('la navigation tactile reste accessible en paysage', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Navigation mobile' })
  await expect(nav).toBeVisible()
  await nav.getByRole('button', { name: 'Projets' }).click()
  await expect(page.getByRole('heading', { name: 'Projets', exact: true })).toBeVisible()
  await nav.getByRole('button', { name: 'Plus' }).click()
  await expect(page.getByRole('menuitem', { name: 'Paramètres' })).toBeVisible()
})

test('la navigation libère la place pour le clavier tactile', async ({ page }) => {
  await page.addInitScript(() => {
    const viewport = Object.assign(new EventTarget(), { height: window.innerHeight })
    Object.defineProperty(window, 'visualViewport', { value: viewport, configurable: true })
  })
  await page.goto('/profile')
  await page.getByLabel('Ton nom').focus()
  await page.evaluate(() => {
    const viewport = window.visualViewport as unknown as EventTarget & { height: number }
    viewport.height = window.innerHeight - 170
    viewport.dispatchEvent(new Event('resize'))
  })
  await expect(page.locator('html')).toHaveAttribute('data-keyboard-open', 'true')
  await expect(page.getByRole('navigation', { name: 'Navigation mobile' })).toBeHidden()
  await page.evaluate(() => {
    const viewport = window.visualViewport as unknown as EventTarget & { height: number }
    viewport.height = window.innerHeight
    viewport.dispatchEvent(new Event('resize'))
  })
  await expect(page.locator('html')).toHaveAttribute('data-keyboard-open', 'false')
})

test('la saisie au clavier physique reste utilisable', async ({ page }) => {
  await page.goto('/profile')
  const name = page.getByLabel('Ton nom')
  await name.focus()
  await name.press('ControlOrMeta+A')
  await name.pressSequentially('Alex')
  await name.press('Tab')
  await page.getByRole('button', { name: 'Enregistrer' }).press('Enter')
  await expect(page.getByText('Nom enregistré sur cet appareil.')).toBeVisible()
})
