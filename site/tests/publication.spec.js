import { test, expect } from '@playwright/test'
import { development, profiles, release } from '../src/publication.js'
import { elapsed } from '../src/benchmarks.js'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
})
test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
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

test('the booking example distinguishes a regression from a fix ready for fresh checks', async ({ page }) => {
  const example = page.locator('.booking')
  const result = example.getByRole('status')
  await expect(example).toContainText('Scripted example')
  await expect(example.getByRole('group')).toHaveAccessibleName('Choose when to block a booking')
  await expect(result.locator('.booking-grid i')).toHaveCount(100)
  await example.getByRole('radio', { name: 'Same start' }).focus()
  for (const [rule, wrong, finding] of [
    ['Same start', 40, '9–11 and 10–11 share an hour'],
    ['Touch or overlap', 20, '9–10 and 10–11 fit back to back'],
    ['Overlap only', 0, 'Rust reruns the approved checks on this fix'],
  ]) {
    const radio = example.getByRole('radio', { name: rule })
    await expect(radio).toBeFocused()
    await expect(radio).toBeChecked()
    await expect(result.locator('.miss')).toHaveCount(wrong)
    await expect(result.locator('.booking-count span')).toHaveText([`${100 - wrong} correct`, `${wrong} wrong`])
    await expect(result).toContainText(finding)
    if (wrong) {
      await expect(result).toContainText('The Jig rejects it')
      await page.keyboard.press('ArrowRight')
    }
  }
  await expect(result).toContainText('Only after they pass does the model request independent review')
})

test.describe('booking example on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } })
  test('tapping a rule updates the result without horizontal scrolling', async ({ page }) => {
    const example = page.locator('.booking')
    for (const [rule, title] of [['Overlap only', 'Fresh checks first'], ['Touch or overlap', 'Regression']]) {
      await example.getByText(rule, { exact: true }).tap()
      await expect(example.getByRole('status')).toContainText(title)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    }
  })
})

test('the FAQ explains the opt-in delegation budget and isolated proposals', async ({ page }) => {
  const answer = page.locator('details').filter({ hasText: 'ask the model for help while it runs' })
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await answer.locator('summary').press('Enter')
    await expect(answer.locator('code:visible')).toHaveText(['JIGINN_DELEGATE_CALLS=4', 'agents.ask', 'agents.run'])
    await expect(answer).toContainText('agents.ask for a text answer')
    await expect(answer).toContainText('Rust runs it in a separate sandbox')
    await expect(answer).toContainText('Only actual file edits become proposals')
    await expect(answer).toContainText('Printing a patch leaves the files unchanged')
    await expect(answer).toContainText('off by default')
    await expect(answer).toContainText('across the whole assignment')
    await expect(answer).toContainText('the author Jig and its subprocesses send text and files')
    await expect(answer).toContainText('no network access, provider credentials or further model calls')
    await expect(answer).toContainText('calling Jig decides which changes to apply')
    await expect(answer).toContainText('Delivery still requires independent review')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await answer.locator('summary').press('Space')
  }
})

test('the FAQ explains repairs and testing a disputed review finding', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const workflow = page.locator('details').filter({ hasText: 'What happens if a check fails?' })
  await workflow.locator('summary').press('Enter')
  await expect(workflow).toContainText('repeat the same approved check')
  await expect(workflow).toContainText('staged files and saved evidence')
  await expect(workflow).toContainText('approved checks still have to pass before delivery')
  await expect(workflow).toContainText('A command can succeed even if it skips a test')
  await expect(workflow).toContainText('every name that previously passed for that check')
  await expect(workflow).toContainText('back-to-back booking test')
  const review = page.locator('details').filter({ hasText: 'What if a reviewer is wrong?' })
  await review.locator('summary').press('Enter')
  await expect(review.locator('p').first()).toBeVisible()
  await expect(review).toContainText('A correction needs independent review and your approval')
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
  const full = answer.getByRole('button', { name: /full-size approval/ })
  await page.keyboard.press('Tab')
  await expect(full).toBeFocused()
  await expect(answer).toContainText('local tools, subprocesses and private files')
  await expect(answer).toContainText('anything the Jig or its subprocesses can read')
  await expect(answer).toContainText('Independent checks never get this permission')
  await expect(answer).toContainText('local Chromium for its own experiments')
  await expect(answer).toContainText('I to inspect the Jig')
  await expect(answer).toContainText('deny it')
  await expect(answer.locator('figcaption')).toContainText('Scripted example')
  await expect(answer.locator('figcaption')).toContainText('run the Python check repeatedly')
  await expect(answer.locator('figcaption')).toContainText('project hooks and try the same temporary edits on copies of the original and staged files')
  await expect(page.locator('details').filter({ hasText: 'What happens if a check fails?' })).toContainText('disposable copy')
  await expect(full).toHaveAttribute('aria-haspopup', 'dialog')
  const image = full.locator('img')
  await expect(image).toHaveAttribute('alt', /Jig 2.*Python check.*interactive-result\.txt/)
  await expect.poll(() => image.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([1440, 800])
  const url = page.url()
  await full.press('Enter')
  const zoom = page.getByRole('dialog', { name: 'Approval example' })
  await expect(zoom).toBeVisible()
  await expect(zoom.locator('img')).toHaveAttribute('src', /replacement\.png$/)
  await expect(zoom.locator('img')).toHaveAttribute('alt', await image.getAttribute('alt'))
  await expect(zoom.locator('#zoom-description')).toHaveText(await answer.locator('figcaption').textContent())
  await expect(zoom.locator('.step-controls')).toBeHidden()
  await page.keyboard.press('ArrowRight')
  await expect(zoom.locator('img')).toHaveAttribute('src', /replacement\.png$/)
  await page.keyboard.press('Escape')
  await expect(full).toBeFocused()
  await expect(answer).toHaveAttribute('open', '')
  await expect(page).toHaveURL(url)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('opening a FAQ screenshot and returning to the tour preserves the selected step', async ({ page }) => {
  await page.getByRole('button', { name: /02 Review/ }).click()
  await page.locator('#tour .terminal-screen').click()
  await expect(page.locator('#zoom-title')).toHaveText('2 / 8 · Review')
  await page.locator('#zoom [data-close]').click()
  await page.locator('#faq summary').filter({ hasText: 'before approving' }).click()
  await page.locator('#faq .screenshot img').click()
  await expect(page.locator('#zoom-title')).toHaveText('Approval example')
  await page.locator('#zoom [data-close]').click()
  await page.getByRole('button', { name: 'Enlarge terminal screenshot' }).click()
  await expect(page.locator('#zoom-title')).toHaveText('2 / 8 · Review')
  await expect(page.locator('#zoom img')).toHaveAttribute('src', /review\.png$/)
  const activeCaption = await page.locator('#step-copy [aria-hidden=false]').innerText()
  await expect(page.locator('#zoom-description')).toHaveText(activeCaption, { useInnerText: true })
  await page.locator('#zoom [data-step="1"]').click()
  await expect(page.locator('#zoom-title')).toHaveText('3 / 8 · Run')
})

test('the recovery FAQ distinguishes rejected proposals from partial work', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const answer = page.locator('details').filter({ hasText: 'survives an unfinished Jig' })
  await answer.locator('summary').press('Enter')
  await expect(answer.locator('p').first()).toContainText('A rejected proposal never runs')
  await expect(answer.locator('p').first()).toContainText('unchanged workspace')
  await expect(answer).toContainText('inspect the files it left behind')
  await expect(answer.locator('p').last()).toContainText('load a saved helper')
  await expect(answer).toContainText('read the full test log')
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

test('watch a session without changing its approvals', async ({ page }) => {
  const question = page.locator('summary').filter({ hasText: 'watch a run' })
  await question.press('Enter')
  const answer = page.locator('details[open]')
  await expect(answer.locator('code')).toHaveText('jiginn watch RUN_ID')
  await expect(answer).toContainText('Open Agents to see delegated tasks')
  await expect(answer).toContainText('remaining calls and any unverified notes')
  await expect(answer).toContainText('Esc to leave the viewer')
  await expect(answer).toContainText('original session, where you control approvals')
  await question.press('Space')
  await expect(page.locator('details[open]')).toHaveCount(0)
})

test('the verification FAQ explains the limit of passing tests', async ({ page }) => {
  const question = page.locator('summary').filter({ hasText: 'pass its tests' })
  await question.press('Enter')
  const answer = page.locator('details[open]')
  await expect(answer).toContainText('what Python could still measure')
  await expect(answer).toContainText('current source excerpts')
  await expect(answer).toContainText('excerpts from the latest checks')
  await expect(answer).toContainText('propose a correction to the failed step')
  await expect(answer).toContainText('fresh read-only Jig')
  await expect(answer).toContainText('skip the experiment')
  await expect(answer).toContainText('investigation needs authorization')
  await expect(answer).toContainText('A fresh reviewer checks the method')
  await expect(answer).toContainText('missed requirement can still block delivery')
  await expect(answer).toContainText('A repaired version needs fresh evidence')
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
  await expect(item).toContainText('all checks must run again')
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
  await expect(item).toContainText('match the reviewed version')
  await expect(item).toContainText('never authorizes overwriting an existing file')
  await expect(item).toContainText('restoring a deleted Git file')
  await expect(page.locator('details').filter({ hasText: 'What happens if a check fails?' })).toContainText('cannot waive the missing result')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('the table keeps development grades, scale, elapsed time and cost together', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Development benchmarks' })
  await expect(page.locator('#benchmarks')).not.toContainText(/synthetic|paired projects/i)
  await expect(page.locator('#study-scope')).toContainText('343.6 / 500 across 10 final grades')
  await expect(page.locator('[data-status=provisional]')).toHaveCount(4)
  await expect(page.locator('[data-status=restricted]')).toHaveCount(1)
  await expect(table.getByRole('columnheader')).toHaveText(['Specification', 'Harness', 'Score / 500', 'Time', 'Est. cost'])
  await expect(table.locator('tbody')).toHaveCount(development.length)
  for (const [index, task] of development.entries()) {
    const group = table.locator('tbody').nth(index)
    await expect(group.locator('.spec')).toHaveAttribute('rowspan', String(task.results.length))
    await expect(group.locator('.spec button')).toHaveAttribute('aria-haspopup', 'dialog')
    await expect(group.locator('.harness strong')).toHaveText(task.results.map(r => profiles[r.profile].harness))
    for (const [i, result] of task.results.entries()) {
      const row = group.locator('tr').nth(i)
      await expect(row).toHaveAttribute('data-status', result.status)
      const score = row.getByRole('button', { name: /out of 500/ })
      await expect(score).toHaveText(String(result.score))
      await expect(score).toHaveAccessibleDescription(new RegExp(result.review.worked.slice(0, 10)))
      expect(await score.evaluate(el => parseFloat(el.style.getPropertyValue('--score')))).toBe(result.score / 5)
      await expect(row.getByRole('cell').nth(1)).toHaveText(elapsed(result.seconds))
      await expect(row.getByRole('cell').nth(2)).toHaveText('$' + result.usd.toFixed(4))
    }
  }
})

test('scores keep visible bars on phones, tablets and desktops', async ({ page }) => {
  for (const width of [320, 390, 768, 800, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.locator('.spec strong')).toHaveText(development.map(t => t.name))
    await expect(page.locator('.score')).toHaveText(development.flatMap(t => t.results.map(r => String(r.score))))
    const widths = await page.locator('.score').evaluateAll(items =>
      items.map(el => parseFloat(getComputedStyle(el, '::before').width)))
    expect(Math.min(...widths)).toBeGreaterThan(32)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await expect(page.locator('[data-status="failed"]')).toHaveCount(0)
  }
})

test.describe('score explanations by touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })
  test('benchmark names open the right details on touch and reset scroll', async ({ page }) => {
    const dialog = page.getByRole('dialog')
    for (const { name, problem, why } of development) {
      await page.locator('.spec button').filter({ hasText: name }).tap()
      await expect(dialog).toHaveAccessibleName(name)
      await expect(dialog.getByRole('heading', { name: problem, exact: true })).toBeInViewport()
      await expect(dialog.locator('#spec-why')).toHaveText(why)
      const body = dialog.getByRole('region')
      expect(await body.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      await body.press('End')
      await expect(dialog.locator('#spec-stack li').last()).toBeInViewport()
      await dialog.getByRole('button', { name: 'Close' }).tap()
      await expect(dialog).toHaveCount(0)
    }
  })
})

test('every benchmark names the engineering problem, individual checks and technologies', async ({ page }) => {
  for (const [index, task] of development.entries()) {
    const trigger = page.locator('.spec button').nth(index)
    await trigger.press('Enter')
    const dialog = page.getByRole('dialog', { name: task.name })
    await expect(dialog.locator('#spec-topic')).toHaveText(task.topic)
    await expect(dialog.getByRole('heading', { name: task.problem, exact: true })).toBeVisible()
    await expect(dialog.locator('#spec-why')).toHaveText(task.why)
    await expect(dialog.locator('#spec-checks li')).toHaveText(task.checks)
    await expect(dialog.locator('#spec-stack li')).toHaveText(task.stack)
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
})

test('How we measure explains scoring separately from the benchmarks', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const trigger = page.locator('[data-open=method]')
  await trigger.press('Enter')
  const method = page.getByRole('dialog', { name: 'How we measure' })
  await expect(method).toContainText('out of 500')
  await expect(method).toContainText('Only final grades')
  for (const task of development) await expect(method).not.toContainText(task.name)
  await method.getByRole('region').press('End')
  await expect(method.locator('p').last()).toBeInViewport()
  await expect(method.getByRole('button', { name: 'Close' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
