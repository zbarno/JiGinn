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
      await expect(status).toContainText('Formal comparison paused')
      await expect(status).toContainText('different test environments')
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

test('the paused benchmark separates development runs from the earlier comparison', async ({ page }) => {
  test.skip(Boolean(report), 'A matched report is now available')
  await page.setViewportSize({ width: 320, height: 568 })
  await page.getByRole('button', { name: 'How we measure' }).click()
  const method = page.getByRole('dialog', { name: 'How we measure' })
  await expect(method).toContainText('first 20 development runs')
  await expect(method).toContainText('successive builds on synthetic tasks')
  await expect(method).toContainText('delivered eleven projects. Three met all acceptance criteria.')
  await expect(method).toContainText('Seven passed external checks, but independent review found missing behavior or tests')
  await expect(method).toContainText('Nine runs ended without delivery')
  await expect(method).toContainText('202 Jigs, 108 changed files and ran a check. Sixteen combined edits with multiple checks')
  await expect(method).toContainText('all 26 groups of external checks on the C17 project and all 16 on the Python project')
  const scores = method.getByRole('table', { name: 'Blind scores out of 500 and estimated API cost' })
  await expect(scores.getByRole('columnheader')).toHaveText(['Project', 'JiGinn', 'Codex'])
  await expect(scores.getByRole('rowheader')).toHaveText(['C17', 'Python'])
  await expect(scores.getByRole('cell')).toHaveText(['473$0.0139', '479$0.0063', '474$0.0203', '480$0.0054'])
  await expect(method).toContainText('A broker request can include multiple internal calls')
  await expect(method).toContainText('JiGinn scored 486/500 at $0.0441')
  await expect(method).toContainText('prevent a fair performance claim')
  await expect(method).toContainText('280 metered requests cost an estimated $0.6405')
  await expect(method).toContainText('only 8 of 23 external checks')
  await expect(method).toContainText('The fourth run needed a browser file outside the approved list.')
  await expect(method).toContainText('Across 24 synthetic runs, JiGinn delivered 13 projects and three met all acceptance criteria.')
  await expect(method).toContainText('341 metered requests cost an estimated $0.8329')
  await expect(method).toContainText('Across four attempts on one web application, JiGinn made no delivery.')
  await expect(method).toContainText('There is no JiGinn delivery score for this task.')
  await expect(method).toContainText('total cost is unknown')
  expect(await method.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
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

test('the FAQ explains repairs and testing a disputed review finding', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const workflow = page.locator('details').filter({ hasText: 'What happens if a check fails?' })
  await workflow.locator('summary').press('Enter')
  await expect(workflow).toContainText('repeat the same approved check')
  await expect(workflow).toContainText('staged files and saved evidence')
  await expect(workflow).toContainText('approved checks still have to pass before delivery')
  const review = page.locator('details').filter({ hasText: 'What if a reviewer is wrong?' })
  await review.locator('summary').press('Enter')
  await expect(review.locator('p')).toBeVisible()
  await expect(review).toContainText('A fresh Jig can inspect')
  await expect(review).toContainText('use an approved check')
  await expect(review).toContainText('Independent review can still block delivery')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('keyboard users can trace the scripted repair one step at a time', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.locator('summary').filter({ hasText: 'a check fails' }).press('Enter')
  const example = page.getByRole('group', { name: /Scripted example/ })
  const result = example.getByRole('status')
  await page.keyboard.press('Tab')
  const steps = [['Start', '2 of 4 passed'], ['Code fix', '3 of 4 passed'], ['Test fix', '4 of 4 passed']]
  for (const [step, count] of steps) {
    if (step !== 'Start') await page.keyboard.press('ArrowRight')
    const radio = example.getByRole('radio', { name: step })
    await expect(radio).toBeFocused()
    await expect(radio).toBeChecked()
    await expect(result.locator('strong:visible')).toHaveText(count + '.')
  }
  await expect(result).toContainText('independent reviewer', { useInnerText: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('keyboard users can inspect the scripted command approval example', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const answer = page.locator('details').filter({ hasText: 'before approving a Jig' })
  await answer.locator('summary').press('Enter')
  const full = answer.getByRole('link', { name: /full-size approval/ })
  await page.keyboard.press('Tab')
  await expect(full).toBeFocused()
  await expect(answer).toContainText('I to inspect the Jig')
  await expect(answer).toContainText('deny it')
  await expect(answer.locator('figcaption')).toContainText('Scripted example')
  await expect(answer.locator('figcaption')).toContainText('run the Python check repeatedly')
  await expect(answer.locator('figcaption')).toContainText('project hooks and try the same temporary edits on copies of the original and staged files')
  await expect(page.locator('details').filter({ hasText: 'What happens if a check fails?' })).toContainText('disposable copy')
  await expect(full).toHaveAttribute('href', '/terminal/replacement.png')
  const image = full.locator('img')
  await expect(image).toHaveAttribute('alt', /Jig 2.*Python check.*interactive-result\.txt/)
  await expect.poll(() => image.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([1440, 800])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('the recovery FAQ distinguishes rejected proposals from partial work', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const answer = page.locator('details').filter({ hasText: 'survives an unfinished Jig' })
  await answer.locator('summary').press('Enter')
  await expect(answer.locator('p').first()).toContainText('A rejected proposal never runs')
  await expect(answer.locator('p').first()).toContainText('unchanged workspace')
  await expect(answer).toContainText('inspect the files it left behind')
  await expect(answer.locator('p').last()).toContainText('load a saved helper')
  await expect(answer).toContainText('Private helpers stay out of the delivered project')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('the planning FAQ explains which files the model can see', async ({ page }) => {
  await page.locator('summary').filter({ hasText: 'during planning' }).press('Enter')
  const answer = page.locator('details[open]')
  await expect(answer).toContainText('by name only')
  await expect(answer).toContainText('grants no extra access')
  await expect(answer).toContainText('doesn’t guarantee inclusion')
  await expect(answer).toContainText('--source-extension dsl')
  await expect(answer).toContainText('Keep credentials and unrelated private files outside the project')
})

test('arrow keys switch the planning example and its related test at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.locator('summary').filter({ hasText: 'Which files' }).press('Enter')
  const example = page.getByRole('group', { name: 'Try an example path' })
  const result = example.getByRole('status')
  await page.keyboard.press('Tab')
  await expect(example.getByRole('radio', { name: '@/src/cart.ts' })).toBeFocused()
  await expect(result).toHaveText('JiGinn may prioritize src/cart.ts and cart.test.ts.', { useInnerText: true })
  await page.keyboard.press('ArrowRight')
  await expect(example.getByRole('radio', { name: '@/src/search.ts' })).toBeChecked()
  await expect(result).toHaveText('JiGinn may prioritize src/search.ts and search.test.ts.', { useInnerText: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('the verification FAQ explains the limit of passing tests', async ({ page }) => {
  const question = page.locator('summary').filter({ hasText: 'pass its tests' })
  await question.press('Enter')
  const answer = page.locator('details[open]')
  await expect(answer).toContainText('read-only Jig from your original request')
  await expect(answer).toContainText('before seeing the implementation or test results')
  await expect(answer).toContainText('investigation needs authorization')
  await expect(answer).toContainText('A fresh reviewer checks the method')
  await expect(answer).toContainText('missed requirement can still block delivery')
  await question.press('Space')
  await expect(page.locator('details[open]')).toHaveCount(0)
})

test('a test disagreement requires checking the spec and preserving approval', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const item = page.locator('details').filter({ hasText: 'a mistake in a proposed test' })
  await item.locator('summary').press('Enter')
  await expect(item.locator('p')).toBeVisible()
  await expect(item).toContainText('compare the two calculations')
  await expect(item).toContainText('against your spec')
  await expect(item).toContainText('requires a new approval')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('the playlist example keeps expected errors separate from successful plays', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.locator('summary').filter({ hasText: 'a mistake in a proposed test' }).press('Enter')
  const pair = page.getByRole('group', { name: /Pick a song/ })
  const result = pair.getByRole('status')
  await page.keyboard.press('Tab')
  await expect(pair.getByRole('radio', { name: 'All pairs' })).toBeFocused()
  await expect(result.getByText('Missing', { exact: true })).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(pair.getByRole('radio', { name: 'Linked pairs' })).toBeChecked()
  await expect(result.getByText('Error test', { exact: true })).toBeVisible()
  await expect(result.getByText('Missing', { exact: true })).toBeHidden()
  await expect(result).toContainText('reviewer still has to check', { useInnerText: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('the file change FAQ separates verification and write permission', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const item = page.locator('details').filter({ hasText: 'When does JiGinn change my files?' })
  await item.locator('summary').press('Enter')
  await expect(item).toContainText('match the verified version')
  await expect(item).toContainText('never authorizes overwriting an existing file')
  await expect(item).toContainText('restoring a deleted Git file')
  await expect(page.locator('details').filter({ hasText: 'What happens if a check fails?' })).toContainText('cannot waive the missing result')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
