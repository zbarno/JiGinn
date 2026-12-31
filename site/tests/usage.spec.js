import { test, expect } from '@playwright/test'
import { development } from '../src/publication.js'

test('the token view preserves every score and its own full-run counts', async ({ page }) => {
  await page.goto('/#benchmarks')
  const tokens = page.getByRole('button', { name: 'Token efficiency' })
  const quality = page.getByRole('button', { name: 'Quality & cost' })
  await expect(quality).toHaveAttribute('aria-pressed', 'true')
  await tokens.press('Space')
  await expect(tokens).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.runs').getByRole('columnheader')).toHaveText([
    'Specification', 'Harness', 'Score / 500', 'Input', 'Cached', 'Output',
  ])
  const dialog = page.locator('#score-detail')
  const usage = dialog.locator('#score-usage')
  const rows = development.flatMap(t => t.results)
  for (const [i, r] of rows.entries()) {
    const row = page.locator('.runs tbody tr').nth(i)
    if (!r.usage) {
      await expect(row.locator('.input, .cached, .output')).toHaveText(['—', '—', '—'])
      await row.locator('.score').press('Enter')
      await expect(usage).toContainText('Unavailable')
      await expect(usage.locator('.cache-bar')).toBeHidden()
      await expect(usage.locator('.delegate-usage')).toBeHidden()
      await page.keyboard.press('Escape')
      continue
    }
    const { input, cached, output, reasoning, delegates } = r.usage
    const exact = n => n.toLocaleString('en-US')
    await expect(row.locator('.input')).toHaveAttribute('title', exact(input) + ' tokens')
    await expect(row.locator('.output')).toHaveAttribute('title', exact(output) + ' tokens')
    const score = row.locator('.score')
    await expect(score).toHaveText(String(r.score))
    await score.press('Enter')
    await expect(usage.locator('h3')).toBeInViewport()
    await expect(usage).toContainText(exact(input + output))
    if (cached !== null && input) {
      const rate = (100 * cached / input).toFixed(1) + '%'
      await expect(row.locator('.cached small')).toHaveText(rate)
      await expect(usage.locator('h3 span')).toHaveText(rate + ' cached')
      await expect(usage).toContainText(exact(input - cached))
    }
    if (reasoning !== null) await expect(usage).toContainText(exact(reasoning))
    const subset = usage.locator('.delegate-usage')
    await expect(subset).toBeVisible({ visible: !!delegates })
    if (delegates) await expect(subset.locator('dd').first()).toHaveText(String(delegates.requests))
    if (delegates?.requests) await expect(subset).toContainText(exact(delegates.input))
    await page.keyboard.press('Escape')
    await expect(score).toBeFocused()
  }
  await quality.press('Enter')
  await expect(page.locator('.runs .input').first()).toBeHidden()
  await page.locator('.score').first().click()
  await expect(dialog.locator('.reading > :first-child')).toHaveId('worked-title')
  await expect(dialog.locator('.reading > h3:visible').first()).toBeInViewport()
})

test('both comparison views fit a phone, tablet and desktop', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce', baseURL: test.info().project.use.baseURL })
  try {
    await page.goto('/#benchmarks')
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 390, 621, 781, 1280]) {
      await page.setViewportSize({ width, height: 790 })
      for (const view of ['tokens', 'quality']) {
        await page.locator('.bench-switch [data-view=' + view + ']').tap()
        await expect(page.locator('.runs')).toHaveAttribute('data-view', view)
        expect(await page.locator('.runs td.stat:visible').evaluateAll(cells =>
          cells.length > 0 && cells.every(c => c.scrollWidth <= c.clientWidth + 1))).toBe(true)
        await page.locator('.score').first().tap()
        const body = page.locator('#score-detail .reading')
        expect(await body.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
        await page.locator('#score-detail [data-close]').tap()
      }
    }
  } finally {
    await page.close()
  }
})
