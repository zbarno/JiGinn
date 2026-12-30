import { test, expect } from '@playwright/test'

test('model and permission previews explain the choices and return focus', async ({ page }) => {
  await page.goto('/#faq')
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 770 })
    const faq = page.locator('details').filter({ hasText: 'Can I use my own model?' })
    await faq.locator('summary').press('Enter')
    await expect(faq).toContainText('without using inference tokens')
    await expect(faq).toContainText('GPT-6 Luna with Medium reasoning')
    await expect(faq).toContainText('decline either separately')
    for (const [label, name] of [['model selector', 'Select a model'], ['settings example', 'JiGinn Settings']]) {
      const button = faq.getByRole('button', { name: 'Open the full-size ' + label })
      await button.press('Enter')
      const dialog = page.getByRole('dialog', { name })
      await expect(dialog).toBeVisible()
      await expect.poll(() => dialog.locator('img').evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([1000, 700])
      await page.keyboard.press('Escape')
      await expect(button).toBeFocused()
    }
    await faq.locator('summary').press('Space')
  }
})
