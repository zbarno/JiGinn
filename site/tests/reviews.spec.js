import { test, expect } from '@playwright/test'
import { development, profiles } from '../src/publication.js'
import { costPerPoint } from '../src/usage.js'
import { elapsed, scoreSummary } from '../src/benchmarks.js'

const scored = development.flatMap(task => task.results
  .filter(result => result.score !== null)
  .map(result => ({ task, result })))
const firstScore = scored[0].result
const showModel = new Set(scored.map(({ result }) => {
  const { model, effort } = profiles[result.profile]
  return model + ' · ' + effort
})).size > 1

function capture(screens, view) {
  return '/benchmarks/' + screens.base + '-' + view + '.png?v=' + screens.sha256[view]
}

function views(screens) {
  return ['desktop', 'mobile'].filter(view => screens?.[view])
}

function delivery({ source, autonomous, applied, ready }) {
  const flag = value => value === null ? 'Not recorded' : value ? 'Yes' : 'No'
  return [source, flag(autonomous), flag(applied),
    ready === null ? 'No internal assessment' : ready ? 'Confirmed' : 'Not established']
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#benchmarks')
  await page.evaluate(() => document.fonts.ready)
})

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('scores explain themselves on hover and keyboard focus with Escape dismissal', async ({ page }) => {
  const trigger = page.locator('.score').first()
  const tooltip = page.getByRole('tooltip')
  await trigger.hover()
  await expect(tooltip).toContainText(firstScore.review.worked || firstScore.review.missed)
  await tooltip.hover()
  await expect(tooltip).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tooltip).toHaveCount(0)
  await trigger.focus()
  await expect(tooltip).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(tooltip).toContainText(scored[1].task.name + ' · Codex')
  await expect(tooltip).toContainText(scored[1].result.review.missed || scored[1].result.review.worked)
  await page.keyboard.press('Escape')
  await expect(tooltip).toHaveCount(0)
  await expect(page.locator('.score').nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: /OpsBoard/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.score').nth(1)).toBeFocused()
  await expect(tooltip).toHaveCount(0)
})

test('score reasons survive keyboard scrolling with motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 375, height: 667 })
  await page.locator('[data-open=method]').focus()
  for (const button of await page.locator('.bench-switch button').all()) {
    await page.keyboard.press('Tab')
    await expect(button).toBeFocused()
  }
  for (const [index, task] of development.entries()) {
    await page.keyboard.press('Tab')
    await expect(page.locator('.spec button').nth(index)).toBeFocused()
    const group = page.locator('.runs tbody').nth(index)
    for (const [i, result] of task.results.entries()) {
      if (result.score === null) continue
      await page.keyboard.press('Tab')
      const score = group.locator('tr').nth(i).locator('.score')
      await expect(score).toBeFocused()
      await expect(score).toBeInViewport({ ratio: 0.95 })
      await expect(page.getByRole('tooltip')).toContainText(result.review.missed || result.review.worked)
    }
  }
})

test('each score opens its own findings, marks, caps and original captures', async ({ page }) => {
  const dialog = page.locator('#score-detail')
  const downloads = () => page.evaluate(() => performance.getEntriesByType('resource')
    .filter(entry => entry.name.includes('/benchmarks/')).length)
  await page.locator('.score').first().hover()
  expect(await downloads()).toBe(0)
  for (const [i, { task, result }] of scored.entries()) {
    const score = page.locator('.score').nth(i)
    const { status, review, score: value } = result
    await score.press('Enter')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('h2')).toContainText(task.name)
    await expect(dialog.locator('h2 span')).toHaveText(value + ' / 500')
    await expect(dialog.locator('#score-profile')).toContainText(status)
    await expect(dialog.locator('#score-delivery dd')).toHaveText(delivery(result))
    await expect(dialog.locator('#score-cost')).toBeVisible({ visible: result.usd === null })
    if (result.usd === null) await expect(dialog.locator('#score-cost')).toContainText('cost of the full run is unknown')
    await expect(dialog.locator('#score-profile')).toContainText(profiles[result.profile].harness)
    await expect(dialog.locator('#score-worked')).toHaveText(review.worked || '')
    await expect(dialog.locator('#score-missed')).toHaveText(review.missed || '')
    await expect(dialog.locator('#score-note')).toHaveText([review.note, review.screenNote].filter(Boolean).join(' '))
    const hasMarks = Boolean(review.points || review.raw != null)
    await expect(dialog.locator('#score-breakdown')).toBeVisible({ visible: hasMarks })
    if (hasMarks) {
      const breakdown = (review.points || []).map(([,earned, max]) =>
        earned === null ? max + ' unassessed' : earned + ' / ' + max)
      const raw = review.raw ?? review.points.reduce((n,[,earned]) => n + (earned ?? 0), 0)
      breakdown.push(raw + ' / 500')
      if (review.cap < raw) await expect(score).toHaveAccessibleDescription(new RegExp('from ' + raw + ' to ' + review.cap))
      if (review.cap != null) breakdown.push(review.cap + ' / 500')
      await expect(dialog.locator('#score-points dd')).toHaveText(breakdown)
    }
    const gallery = dialog.locator('#score-gallery')
    await expect(gallery).toBeVisible({ visible: Boolean(review.screens) })
    await expect(gallery.locator('#screen-context')).toHaveText(review.screens?.context || '')
    const available = views(review.screens)
    await expect(gallery.locator('img[src]')).toHaveCount(available.length)
    await expect(gallery.getByRole('button')).toHaveCount(available.length)
    const { harness, model, effort } = profiles[result.profile]
    const name = [task.name, harness, model, effort].join(' · ')
    for (const view of available) {
      const button = gallery.locator('[data-view=' + view + ']')
      await expect(button).toHaveAccessibleName('Enlarge ' + view + ' screenshot of ' + name)
      await expect(button).toHaveAccessibleDescription(review.screens[view])
      const image = button.locator('img')
      await expect(image).toHaveAttribute('alt', review.screens[view])
      await expect(image).toHaveAttribute('src', capture(review.screens, view))
      await image.evaluate(img => img.decode())
    }
    await page.keyboard.press('Escape')
    await expect(score).toBeFocused()
  }
})

test('switching profiles clears the old screenshot while the new one loads', async ({ page }) => {
  const first = scored.findIndex(({ result }) => result.review.screens?.desktop)
  const second = scored.findIndex(({ result }) =>
    result.review.screens?.desktop && result.profile !== scored[first].result.profile)
  test.skip(second < 0, 'Needs two profiles with desktop captures')
  const image = page.locator('#zoom img')
  async function enlarge(index) {
    await page.locator('.score').nth(index).press('Enter')
    await page.locator('#score-detail [data-view=desktop]').press('Enter')
  }
  await enlarge(first)
  await image.evaluate(img => img.decode())
  const previous = await image.evaluate(img => img.currentSrc)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  let release
  const pending = new Promise(resolve => { release = resolve })
  await page.route('**/benchmarks/**', async route => { await pending; await route.continue() })
  try {
    await enlarge(second)
    expect(await image.evaluate(img => img.currentSrc)).not.toBe(previous)
    expect(await image.evaluate(img => img.naturalWidth)).toBe(0)
  } finally {
    release()
  }
  await image.evaluate(img => img.decode())
  expect(await image.evaluate(img => img.currentSrc)).not.toBe(previous)
})

for (const [width, height] of [[320, 568], [568, 320], [1280, 900]]) {
  test('keyboard zoom keeps the profile, grade and focus at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height })
    const review = page.locator('#score-detail')
    const zoom = page.locator('#zoom')
    const seen = new Set()
    for (const [index, { task, result }] of scored.entries()) {
      const { screens } = result.review
      if (!screens || seen.has(result.profile)) continue
      seen.add(result.profile)
      const { harness, model, effort } = profiles[result.profile]
      const score = page.locator('.score').nth(index)
      await score.press('Enter')
      await expect(review.locator('[data-close]')).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(review.getByRole('region')).toBeFocused()
      for (const view of views(screens)) {
        await page.keyboard.press('Tab')
        const button = review.locator('[data-view=' + view + ']')
        await expect(button).toBeFocused()
        await page.keyboard.press('Enter')
        const grade = result.score + '/500' + (result.status === 'final' ? '' : ' · ' + result.status)
        await expect(zoom).toHaveAccessibleName([task.name, harness, model, effort, view, grade].join(' · '))
        await expect(zoom.locator('img')).toHaveAttribute('src', new URL(capture(screens, view), page.url()).href)
        await expect(zoom.locator('#zoom-description')).toHaveText(screens[view])
        await expect(zoom.locator('[data-close]')).toBeInViewport()
        expect(await zoom.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
        await expect(zoom.locator('.zoom-scroll')).toBeInViewport()
        await page.keyboard.press('Escape')
        await expect(button).toBeFocused()
      }
      await page.keyboard.press('Escape')
      await expect(score).toBeFocused()
    }
  })
}

test('a short landscape preview leaves the score clickable', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 })
  const score = page.locator('.score').first()
  await score.evaluate(button => button.scrollIntoView({ block: 'center' }))
  await score.hover()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await score.click()
  await expect(page.locator('#score-detail')).toBeVisible()
  await expect(page.locator('#score-detail [data-close]')).toBeInViewport()
  await page.mouse.click(4, 4)
  await expect(page.locator('#score-detail')).toBeHidden()
})

test.describe('touch reviews', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

  test('touch score details identify every harness, model and reasoning effort', async ({ page }) => {
    const seen = new Set()
    const dialog = page.locator('#score-detail')
    for (const [index, { task, result }] of scored.entries()) {
      if (seen.has(result.profile)) continue
      seen.add(result.profile)
      const { harness, model, effort } = profiles[result.profile]
      const profile = [harness, model, effort].join(' · ')
      const score = page.locator('.score').nth(index)
      if (showModel) await expect(score).toHaveAccessibleName(task.name + ' · ' + profile + ', ' + result.score + ' out of 500')
      await score.tap()
      await expect(dialog.locator('#score-profile')).toContainText(profile)
      await expect(dialog.locator('#score-profile')).toBeInViewport({ ratio: 1 })
      await expect(dialog).toHaveAccessibleName(new RegExp(profile, 'i'))
      await dialog.locator('[data-close]').tap()
    }
  })

  test('zooming in and out preserves the score and scroll position', async ({ page }) => {
    const index = scored.findIndex(({ result }) => result.review.screens && result.review.note)
    test.skip(index < 0, 'No current grade has verified screenshots and a review note')
    const { task, result } = scored[index]
    const { screens } = result.review
    await page.locator('.score').nth(index).tap()
    const review = page.locator('#score-detail')
    await expect(review).toHaveAccessibleName(new RegExp(task.name))
    await expect(review.locator('#screen-context')).toHaveText(screens.context || '')
    const body = review.getByRole('region')
    expect(await body.evaluate(d => d.scrollWidth <= d.clientWidth)).toBe(true)
    for (const view of views(screens)) {
      const button = review.locator('[data-view=' + view + ']')
      await button.evaluate(b => b.scrollIntoView({ block: 'center' }))
      const scrollTop = await body.evaluate(d => d.scrollTop)
      await button.tap()
      const zoom = page.locator('#zoom')
      await expect(zoom).toBeVisible()
      const { harness, model, effort } = profiles[result.profile]
      await expect(zoom.locator('#zoom-title')).toContainText([task.name, harness, model, effort, view].join(' · '))
      const source = new URL(capture(screens, view), page.url())
      await expect(zoom.locator('img')).toHaveAttribute('src', source.href)
      await expect(zoom.locator('.step-controls')).toBeHidden()
      await zoom.locator('[data-close]').tap()
      await expect(review).toBeVisible()
      expect(await body.evaluate(d => d.scrollTop)).toBe(scrollTop)
    }
    await body.press('End')
    await expect(review.locator('#score-note')).toBeInViewport()
    await review.locator('[data-close]').tap()
    await expect(review).toBeHidden()
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  })
})

test('the table keeps development grades, scale, elapsed time and cost together', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Development benchmarks' })
  await expect(page.locator('#benchmarks')).not.toContainText(/synthetic|paired projects/i)
  await expect(page.locator('#study-scope')).toHaveText(scoreSummary())
  await expect(page.locator('[data-status=provisional]')).toHaveCount(scored.filter(r => r.result.status === 'provisional').length)
  await expect(page.locator('[data-status=restricted]')).toHaveCount(1)
  await expect(table.getByRole('columnheader')).toHaveText(['Specification', 'Harness', 'Score / 500', 'Time', 'Est. cost', '¢/point'])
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
      const { model, effort } = profiles[result.profile]
      if (showModel) await expect(row.locator('.harness')).toContainText(model + ' · ' + effort)
      if (result.source !== 'Submitted product') await expect(row.locator('.harness')).toContainText(result.source)
      await expect(row.getByRole('cell').nth(1)).toHaveText(elapsed(result.seconds))
      await expect(row.getByRole('cell').nth(2)).toHaveText(result.usd === null ? 'Unknown' : '$' + result.usd.toFixed(4))
      await expect(row.getByRole('cell').nth(3)).toHaveText(costPerPoint(result))
      if (result.score === null) {
        await expect(score).toHaveCount(0)
        await expect(row).toContainText('Ungraded')
        continue
      }
      await expect(score).toHaveText(String(result.score))
      if (result.usd === null) await expect(score).toHaveAccessibleDescription(/cost of the full run is unknown/)
      await expect(score).toHaveAccessibleDescription(new RegExp((result.review.worked || result.review.missed).slice(0, 10)))
      expect(await score.evaluate(el => parseFloat(el.style.getPropertyValue('--score')))).toBe(result.score / 5)
    }
  }
})

test('scores keep visible bars on phones, tablets and desktops', async ({ page }) => {
  for (const width of [320, 390, 768, 800, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.locator('.spec strong')).toHaveText(development.map(t => t.name))
    await expect(page.locator('.score')).toHaveText(scored.map(({ result }) => String(result.score)))
    const widths = await page.locator('.score').evaluateAll(items =>
      items.map(el => parseFloat(getComputedStyle(el, '::before').width)))
    expect(Math.min(...widths)).toBeGreaterThan(32)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const models = page.locator('.runs .profile span:first-child')
    const wrapped = await models.evaluateAll(labels => labels.filter(label => {
      if (!/^GPT-6-(Luna|Sol)$/.test(label.textContent)) return false
      const range = document.createRange()
      range.selectNodeContents(label)
      return new Set(Array.from(range.getClientRects(), rect => rect.top)).size > 1
    }).map(label => label.textContent))
    expect(wrapped).toEqual([])
    await expect(page.locator('#bench-match')).toHaveText(showModel ? 'Same task.' : 'Same model.')
  }
})

test('a staging assessment or a new profile keeps its own status when switching products', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const dialog = page.locator('#score-detail')
  const first = scored.findIndex(({ result }) => result.review.screens && result.source === 'Submitted product')
  test.skip(first < 0, 'No current submission has screenshots')
  await page.locator('.score').nth(first).click()
  await expect(dialog.locator('#score-delivery dd')).toHaveText(['Submitted product', 'Yes', 'Not recorded', 'No internal assessment'])
  await expect(dialog.locator('#score-gallery')).toBeVisible()
  await page.keyboard.press('Escape')
  const second = scored.findIndex(({ result }) => !result.review.screens)
  await page.locator('.score').nth(second).click()
  const result = scored[second].result
  await expect(dialog.locator('#score-delivery dd')).toHaveText(delivery(result))
  await expect(dialog.locator('#score-gallery')).toBeHidden()
  await expect(dialog.locator('#score-gallery img[src]')).toHaveCount(0)
  const body = dialog.getByRole('region')
  expect(await body.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await body.press('End')
  await expect(dialog.locator(result.review.note || result.review.screenNote ? '#score-note' : '#score-missed')).toBeInViewport()
})
