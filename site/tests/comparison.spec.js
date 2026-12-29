import { expect, test } from '@playwright/test'

test('the proposed review pass stays separate from measured scores', async ({ page }) => {
  await page.goto('/#review-comparison')
  const section = page.getByRole('region', { name: 'What can a Jig catch before review?' })
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'Codex + independent review', 'JiGinn + independent review',
  ])
  await expect(section).toContainText('300 comparisons')
  const plan = section.getByRole('button', { name: 'See the proposed comparison' })
  await plan.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Is one review enough?' })
  await expect(dialog).toContainText('one repair pass')
  await expect(dialog).toContainText('anonymous submissions out of 500')
  await page.keyboard.press('Escape')
  await expect(plan).toBeFocused()
})

test.describe('comparison on a phone', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true })
  test('readers can reach the full plan and close it', async ({ page }) => {
    await page.goto('/#review-comparison')
    await page.getByRole('button', { name: 'See the proposed comparison' }).tap()
    const dialog = page.getByRole('dialog', { name: 'Is one review enough?' })
    const end = dialog.locator('p').last()
    await end.scrollIntoViewIfNeeded()
    await expect(end).toBeInViewport()
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await dialog.getByRole('button', { name: 'Close' }).tap()
    await expect(dialog).not.toBeVisible()
  })
})
