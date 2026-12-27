import { test, expect } from '@playwright/test'
import { release, report } from '../src/publication.js'
import { metrics } from '../src/benchmarks.js'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
})
test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('artwork, controls, and header fit phone, tablet, and desktop screens', async ({ page }) => {
  const hero = page.locator('.scene img')
  await expect.poll(() => hero.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  for (const width of [320, 375, 390, 760, 768, 855, 856, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    const layout = await page.evaluate(() => {
      const title = document.querySelector('h1')
      return {
        scrollWidth: document.documentElement.scrollWidth,
        lines: Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight)),
        icons: [...document.querySelectorAll('.site-header .icon, .actions .icon')]
          .filter(el => el.clientWidth).map(el => el.getBBox().width),
      }
    })
    expect(layout.scrollWidth).toBe(width)
    expect(layout.lines).toBe(2)
    for (const icon of layout.icons) expect(icon).toBeGreaterThan(0)
  }
})

test('mobile navigation and FAQs work with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 770 })
  const menu = page.getByRole('button', { name: 'Navigation menu' })
  await menu.click()
  await expect(page.getByRole('link', { name: 'Why JiGinn' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('link', { name: 'FAQ' }).click()
  await expect(page).toHaveURL(/#faq$/)
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await page.locator('summary').first().press('Enter')
  await expect(page.locator('details[open] p')).toBeVisible()
})

test('the painted terminal opens the video and respects reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 })
  const portal = page.getByRole('button', { name: 'Play the terminal demo' })
  await portal.click()
  await expect(page.locator('#demo')).toBeVisible()
  await expect(page.locator('.stardust i')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(portal).toBeFocused()
})

test('the demo plays, pauses on close, and leads to the five-step tour', async ({ page }) => {
  await page.getByRole('button', { name: 'Watch demo', exact: true }).click()
  const video = page.locator('video')
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0)
  await page.locator('#demo a').click()
  await expect(page).toHaveURL(/#tour$/)
  await expect.poll(() => video.evaluate(v => v.paused)).toBe(true)
  const steps = page.locator('.tour-steps button')
  await expect(steps).toHaveCount(5)
  for (const step of await steps.all()) {
    await step.click()
    await expect(step).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(() => page.locator('#capture').evaluate(img => img.naturalWidth)).toBe(1440)
  }
  await page.getByRole('button', { name: 'Inspect terminal at full size' }).click()
  await expect(page.locator('#zoom img')).toHaveAttribute('src', /completed\.png$/)
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#zoom img')).toHaveAttribute('src', /repair\.png$/)
  await page.keyboard.press('Escape')
  await page.locator('.caption [data-step="1"]').click()
  await expect(page.locator('#capture')).toHaveAttribute('src', /completed\.png$/)
})

test('provider dialogs give the right commands and restore focus', async ({ page, context, browserName }) => {
  // Only Chromium supports granting the test readback access to the system clipboard.
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const commands = {
    openai: '/provider openai', claude: '/provider claude',
    qwen: 'jiginn connect', vllm: 'jiginn connect',
  }
  for (const [id, command] of Object.entries(commands)) {
    const button = page.locator('[data-provider="' + id + '"]')
    await button.press('Enter')
    await expect(page.locator('#connection code')).toHaveText(command)
    await page.getByRole('button', { name: 'Copy command' }).click()
    await expect(page.getByRole('status')).toHaveText('Command copied')
    if (browserName === 'chromium') {
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(command)
    }
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(button).toBeFocused()
  }
})

test('all metrics show matched results or an honest pending state', async ({ page }) => {
  for (const [name, metric] of Object.entries(metrics)) {
    const button = page.locator('[data-metric="' + name + '"]')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#metric-title')).toHaveText(metric.title)
    const pair = report?.metrics[name]
    if (pair) {
      await expect(page.locator('#results strong')).toHaveText([metric.format(pair.jiginn), metric.format(pair.codex)])
      await expect(page.locator('#report-status a')).toHaveAttribute('href', report.url)
    } else {
      await expect(page.locator('#results strong')).toHaveCount(0)
      if (!report) await expect(page.locator('#report-status')).toHaveText('Results pending')
    }
  }
  await page.getByRole('button', { name: 'How we measure' }).click()
  await expect(page.locator('#method')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#method')).toBeHidden()
})

test('release calls to action and downloadable sample spec', async ({ page }) => {
  const destination = release?.url ?? 'https://github.com/zbarno/JiGinn'
  for (const button of await page.locator('[data-open="get"]').all()) {
    await button.click()
    await expect(page.locator('#distribution a')).toHaveAttribute('href', destination)
    await page.keyboard.press('Escape')
  }
  await page.locator('.hero [data-open="get"]').click()
  const pending = page.waitForEvent('download')
  await page.getByText('Download starter spec').click()
  const download = await pending
  expect(download.suggestedFilename()).toBe('reading-list.md')
  expect(await download.failure()).toBeNull()
})
