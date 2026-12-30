import { test, expect } from '@playwright/test'

test('settings preview explains separate permissions and returns focus', async ({ page }) => {
  await page.goto('/#faq')
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 770 })
    const faq = page.locator('details').filter({ hasText: 'Can I use my own model?' })
    await faq.locator('summary').press('Enter')
    await expect(faq).toContainText('without using inference tokens')
    await expect(faq).toContainText('Maximum quality is recommended')
    await expect(faq.locator('figcaption')).toContainText('decline either separately')
    const button = faq.getByRole('button', { name: /full-size settings/ })
    await button.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'JiGinn Settings' })
    await expect(dialog).toBeVisible()
    await expect.poll(() => dialog.locator('img').evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([1000,700])
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
    await faq.locator('summary').press('Space')
  }
})
