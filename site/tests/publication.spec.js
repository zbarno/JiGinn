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

test('each metric distinguishes the paused comparison from published pairs', async ({ page }) => {
  const status = page.locator('#report-status')
  for (const [name, metric] of Object.entries(metrics)) {
    const button = page.locator('[data-metric="' + name + '"]')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#metric-title')).toHaveText(metric.title)
    await expect(page.locator('#metric-detail')).toHaveText(metric.detail)
    if (!report) {
      await expect(status).toContainText('Comparison paused')
      await expect(status).toContainText('No JiGinn delivery qualified for scoring against Codex')
      await expect(page.locator('#results')).toBeEmpty()
      continue
    }
    await expect(status.locator('a')).toHaveAttribute('href', report.url)
    await expect(status).not.toContainText('paused')
    const pair = report.metrics[name]
    if (pair) {
      await expect(page.locator('#results strong')).toHaveText([metric.format(pair.jiginn), metric.format(pair.codex)])
      await expect(page.locator('#results p')).toHaveText(pair.scope)
    } else {
      await expect(page.locator('#results')).toHaveText('No matched results for this metric yet.')
    }
  }
  await page.getByRole('button', { name: 'How we measure' }).click()
  await expect(page.locator('#method')).toContainText('Blocked runs count as unfinished')
  await page.keyboard.press('Escape')
  await expect(page.locator('#method')).toBeHidden()
})

test('all release buttons offer a download only when a Linux build is published', async ({ page }) => {
  const buttons = page.locator('[data-open="get"]')
  await expect(buttons).toHaveCount(3)
  for (const button of await buttons.all()) {
    await expect(button).toHaveAccessibleName(release ? 'Get JiGinn' : 'Release info')
    await expect(button.locator('use')).toHaveAttribute('href', '/icons/ui.svg#' + (release ? 'download' : 'arrow-right'))
    await button.click()
    const box = page.locator('#distribution')
    await expect(box.locator('a')).toHaveAttribute('href', release?.url ?? 'https://github.com/zbarno/JiGinn')
    if (release) {
      await expect(box.locator('p')).toHaveText(release.version + ' · ' + release.platform)
      await expect(box.locator('a')).toHaveText('Download JiGinn')
    } else {
      await expect(box).toContainText('first Linux download isn’t available yet')
      await expect(box).toContainText('Watch → Custom → Releases')
    }
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
  }
})

test('the reading-list spec is available independently of the binary', async ({ page }) => {
  await page.locator('.hero [data-open="get"]').click()
  await expect(page.locator('#get .starter')).toContainText('Before approving the plan')
  const pending = page.waitForEvent('download')
  await page.getByText('Download starter spec').click()
  const download = await pending
  expect(download.suggestedFilename()).toBe('reading-list.md')
  expect(await download.failure()).toBeNull()
})

test('the FAQ distinguishes ordinary repair from an optional review check', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const workflow = page.locator('details').filter({ hasText: 'What happens if a check fails?' })
  await workflow.locator('summary').press('Enter')
  await expect(workflow.locator('p')).toContainText('Classic is the default')
  const review = page.locator('details').filter({ hasText: 'What if a reviewer is wrong?' })
  await review.locator('summary').press('Enter')
  await expect(review.locator('p')).toBeVisible()
  await expect(review).toContainText('opt into the experimental Jig')
  await expect(review).toContainText('approve or skip')
  await expect(review).toContainText('Independent review can still block delivery')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('the planning FAQ explains which files the model can see', async ({ page }) => {
  await page.locator('summary').filter({ hasText: 'during planning' }).press('Enter')
  const answer = page.locator('details[open] p')
  await expect(answer).toContainText('by name only')
  await expect(answer).toContainText('grants no extra access')
  await expect(answer).toContainText('Keep credentials and unrelated private files outside the project')
})

test('the verification FAQ explains the limit of passing tests', async ({ page }) => {
  const question = page.locator('summary').filter({ hasText: 'pass its tests' })
  await question.press('Enter')
  await expect(page.locator('details[open] p')).toContainText('least direct evidence')
  await question.press('Space')
  await expect(page.locator('details[open]')).toHaveCount(0)
})
