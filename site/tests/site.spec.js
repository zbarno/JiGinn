import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/embed/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>Trailer</title>' }))
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
})
test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('artwork, controls, and header fit phone, tablet, and desktop screens', async ({ page }) => {
  const hero = page.locator('.scene img')
  await expect.poll(() => hero.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  for (const width of [320, 375, 390, 480, 481, 540, 541, 760, 761, 768, 855, 856, 960, 961, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    const layout = await page.evaluate(() => {
      const title = document.querySelector('h1')
      return {
        scrollWidth: document.documentElement.scrollWidth,
        stepsFit: [...document.querySelectorAll('.tour-steps, .tour-steps button')]
          .every(el => el.scrollWidth <= el.clientWidth && el.clientWidth >= 44 && el.clientHeight >= 44),
        lines: Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight)),
        releaseLabels: [...document.querySelectorAll('[data-open="get"] span')]
          .map(el => Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight))),
        icons: [...document.querySelectorAll('.site-header .icon, .actions .icon')]
          .filter(el => el.clientWidth).map(el => el.getBBox().width),
      }
    })
    expect(layout.scrollWidth).toBe(width)
    expect(layout.stepsFit).toBe(true)
    expect(layout.lines).toBe(2)
    expect(layout.releaseLabels).toEqual([1, 1, 1])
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

test('the painted terminal opens the teaser on a phone and respects reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 })
  const portal = page.getByRole('button', { name: 'Play teaser trailer' })
  const player = page.locator('#trailer iframe')
  await expect(player).toHaveCount(0)
  await portal.click()
  await expect(page.getByRole('dialog', { name: 'JiGinn teaser trailer' })).toBeVisible()
  // WebKit rounds the intersection of a fractional-width frame to whole pixels.
  await expect(player).toBeInViewport({ ratio: 0.995 })
  await expect(page.getByRole('link', { name: 'Watch on YouTube' })).toHaveAttribute('href', 'https://youtu.be/ROKmTelgWV4')
  await expect(page.locator('.scene .sky')).toBeHidden()
  await expect(page.locator('.motion-toggle')).toBeHidden()
  await expect(page.locator('.particles')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(player).toHaveCount(0)
  await expect(portal).toBeFocused()
})

// The active navigation link can change before smooth scrolling finishes.
async function settleSection(page, target) {
  await expect.poll(() => page.locator(target).evaluate(async el => {
    const bar = document.querySelector('.site-header')
    const position = scrollY
    for (let frame = 0; frame < 4; frame++) {
      await new Promise(resolve => requestAnimationFrame(resolve))
      if (scrollY !== position) return false
    }
    return Math.abs(el.getBoundingClientRect().top - bar.getBoundingClientRect().bottom) < 2
  })).toBe(true)
}

test.describe('animated scenes', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('the mouse trail fades, passes clicks through and stops immediately on pause', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 720 })
    const layer = page.locator('.particles')
    await page.mouse.move(300, 30)
    await page.mouse.move(500, 50, { steps: 6 })
    await expect(layer).toBeVisible()
    await expect(layer).toHaveCSS('pointer-events', 'none')
    await expect(layer).toHaveCount(0)
    await page.mouse.move(760, 400, { steps: 6 })
    await page.getByRole('button', { name: 'Pause effects' }).click()
    await page.mouse.move(400, 300, { steps: 6 })
    await expect(layer).toHaveCount(0)
  })

  test('stationary clicks and ordinary scrolling never trigger a burst', async ({ page }) => {
    // Activate controls without moving a mouse so its trail cannot mask a burst.
    const expectQuiet = async () => {
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      await expect(page.locator('.particles')).toHaveCount(0, { timeout: 350 })
    }
    await page.locator('.scene img').evaluate(el => el.click())
    await expectQuiet()
    await page.locator('.header-actions [data-open="get"]').press('Enter')
    const close = page.locator('#get [data-close]')
    await expect(close).toBeFocused()
    await expectQuiet()
    await close.press('Enter')
    await expectQuiet()
    await page.locator('header .wordmark').press('Enter')
    await expectQuiet()
    await page.locator('#benchmarks').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    await expectQuiet()
    await page.locator('.spec button').first().press('Enter')
    await expect(page.locator('#spec-detail')).toBeVisible()
    await expectQuiet()
    await page.keyboard.press('Escape')
  })

  test('a section link produces a full-screen burst only when it moves the page', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 720 })
    const layer = page.locator('.particles')
    const link = page.locator('nav [href="#benchmarks"]')
    await link.press('Enter')
    // Sample the far corner, outside the area of the link itself.
    await page.waitForFunction(() => {
      const canvas = document.querySelector('body > .particles')
      if (!canvas || !window.scrollY) return false
      const ctx = canvas.getContext('2d')
      return ctx.getImageData(0, canvas.height - 160, 220, 160).data.some(value => value > 15)
    })
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(layer).toHaveCount(0)
    await settleSection(page, '#benchmarks')
    const before = await page.evaluate(() => scrollY)
    await link.press('Enter')
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    await expect(layer).toHaveCount(0, { timeout: 350 })
    await settleSection(page, '#benchmarks')
    expect(await page.evaluate(() => scrollY)).toBe(before)
    // Reproduce the one-pixel focus adjustment seen in WebKit.
    await link.focus()
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), before - 1)
    expect(await page.evaluate(() => scrollY)).toBe(before - 1)
    await link.press('Enter')
    await settleSection(page, '#benchmarks')
    await expect(layer).toHaveCount(0, { timeout: 350 })
    await page.locator('header .wordmark').press('Enter')
    await expect(layer).toBeVisible()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('after navigating to #tour, switching images never returns to the section anchor', async ({ page }) => {
    await page.locator('nav a[href="#tour"]').click()
    await expect(page).toHaveURL(/#tour$/)
    await settleSection(page, '#tour')
    const steps = page.locator('.tour-steps button')
    await steps.first().evaluate(el => scrollBy({ top: el.getBoundingClientRect().top - 130, behavior: 'instant' }))
    const position = () => page.evaluate(() => [scrollY, history.length])
    const start = await position()
    await steps.nth(2).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('#phase')).toHaveText('run')
    await page.locator('#capture').evaluate(img => img.decode())
    await expect(page.locator('.tour')).not.toHaveClass(/changing/)
    expect(await position()).toEqual(start)
  })

  test('the prompt illuminates, pauses under dialogs and remembers the play control', async ({ page }) => {
    const canvas = page.locator('[data-sky="genie"]')
    // Sample the light at the terminal prompt, avoiding full-page screenshots.
    const light = () => canvas.evaluate(el => {
      const { data } = el.getContext('2d').getImageData(1074, 632, 20, 20)
      return data.reduce((sum, value, i) => i % 4 === 3 ? sum + value : sum, 0)
    })
    await expect.poll(light).toBeGreaterThan(0)
    await page.locator('.scene .portal').click()
    await expect(page.locator('html')).toHaveAttribute('data-suspended', '')
    const frozen = await light()
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    expect(await light()).toBe(frozen)
    await page.keyboard.press('Escape')
    await expect.poll(light).not.toBe(frozen)
    await page.getByRole('button', { name: 'Pause effects' }).press('Enter')
    await expect(canvas).toBeHidden()
    await page.reload()
    await expect(canvas).toBeHidden()
    await page.getByRole('button', { name: 'Resume effects' }).click()
    await expect.poll(light).toBeGreaterThan(0)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(canvas).toBeHidden()
    await expect(page.locator('.motion-toggle')).toBeHidden()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(canvas).toBeVisible()
  })

  test('the mobile header fits and benchmark dialogs and tour steps animate', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 })
    const menu = page.getByRole('button', { name: 'Navigation menu' })
    await expect(menu).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: 'Pause effects' })).toBeInViewport({ ratio: 1 })
    await page.evaluate(() => {
      window.started = []
      document.addEventListener('animationstart', e => window.started.push(e.animationName))
    })
    await page.locator('.spec button').first().click()
    await expect.poll(() => page.evaluate(() => window.started)).toContain('fade-in')
    await expect(page.locator('#spec-title')).toHaveText('OpsBoard')
    await page.keyboard.press('Escape')
    await page.locator('.tour-steps button').nth(2).click()
    await expect.poll(() => page.evaluate(() => window.started)).toContain('scan')
    await expect(page.locator('#capture')).toHaveAttribute('src', /execution\.png$/)
    await expect(page.locator('.hero')).not.toHaveAttribute('data-onscreen', '')
    await expect(page.locator('.tour')).toHaveAttribute('data-onscreen', '')
  })
})

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, reducedMotion: 'no-preference', viewport: { width: 390, height: 844 } })

  test('Analytics and the enlarged tour controls fit a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    const analytics = page.getByRole('button', { name: /08 Analytics/ })
    await analytics.tap()
    await expect(analytics).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#step-copy [aria-hidden=false]')).toContainText('4 Jigs, 3 executions and 12 model requests')
    await page.locator('.terminal-screen').tap()
    await expect(page.locator('#zoom [data-close]')).toBeInViewport({ ratio: 1 })
    const next = page.locator('#zoom [data-step="1"]')
    await expect(next).toBeInViewport({ ratio: 1 })
    await next.tap()
    await expect(page.locator('#zoom-title')).toHaveText('1 / 8 · Plan')
  })

  test('tapping a menu link triggers a burst, opening the menu or pausing does not', async ({ page }) => {
    const layer = page.locator('.particles')
    await page.getByRole('button', { name: 'Navigation menu' }).tap()
    await expect(page.locator('nav')).toBeVisible()
    await expect(layer).toHaveCount(0)
    await page.locator('nav [href="#why"]').tap()
    await expect(layer).toBeVisible()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    await page.getByRole('button', { name: 'Pause effects' }).tap()
    await expect(layer).toHaveCount(0)
    await page.locator('header .wordmark').tap()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(layer).toHaveCount(0)
  })
})

test('the teaser loads only on request, unloads on close, and leads to the eight-step tour', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Watch teaser', exact: true })
  const player = page.locator('#trailer iframe')
  await expect(player).toHaveCount(0)
  const opened = page.waitForRequest('https://www.youtube-nocookie.com/embed/ROKmTelgWV4?autoplay=1&playsinline=1')
  await button.press('Enter')
  await opened
  await expect(player).toHaveAccessibleName('JiGinn teaser trailer on YouTube')
  await page.locator('#trailer [data-close]').first().click()
  await expect(player).toHaveCount(0)
  await expect(button).toBeFocused()
  await button.click()
  await expect(player).toBeVisible()
  await page.getByRole('link', { name: 'Step through a task' }).click()
  await expect(page).toHaveURL(/#tour$/)
  await expect(player).toHaveCount(0)
  await expect(page.locator('#tour .intro')).toContainText('scripted run')
  const steps = page.locator('.tour-steps button')
  await expect(steps).toHaveCount(8)
  const frames = [
    ['plan', 'only the requested file'],
    ['review', 'rejects it before it runs'],
    ['execution', 'Jig 2 writes the file'],
    ['assessment', 'write another Jig or submit this version'],
    ['probe', 'Once approved, Jig 3 checks all 14 bytes'],
    ['repair', 'Jig 4 confirms the bytes already match and challenges the request'],
    ['completed', 'fresh check and independent review'],
    ['analytics', 'All three final checks passed'],
  ]
  for (const [index, [file, caption]] of frames.entries()) {
    const step = steps.nth(index)
    await step.click()
    await expect(step).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#capture')).toHaveAttribute('src', '/terminal/' + file + '.png')
    await expect(page.locator('#step-copy [aria-hidden=false]')).toContainText(caption)
    if (file === 'probe') {
      await expect(step).toHaveAccessibleName('05 Probe')
      await expect(page.locator('#capture')).toHaveAttribute('alt', /Jig 3 waiting for approval/)
    }
    const size = await page.locator('#capture').evaluate(async img => {
      await img.decode()
      return [img.naturalWidth, img.naturalHeight]
    })
    expect(size).toEqual([1440, 800])
  }
  await page.getByRole('button', { name: 'Inspect terminal at full size' }).click()
  await expect(page.locator('#zoom-title')).toHaveText('8 / 8 · Analytics')
  await expect(page.locator('#zoom img')).toHaveAttribute('src', /analytics\.png$/)
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#zoom img')).toHaveAttribute('src', /completed\.png$/)
  await page.keyboard.press('Escape')
  await page.locator('.caption [data-step="1"]').click()
  await expect(page.locator('#capture')).toHaveAttribute('src', /analytics\.png$/)
})

test('tour controls preserve the page position and the manually panned screenshot', async ({ page }) => {
  // At this width the captions wrap to different numbers of lines.
  await page.setViewportSize({ width: 350, height: 820 })
  await page.goto('/?preview=direct#tour')
  await page.evaluate(() => document.fonts.ready)
  const steps = page.locator('.tour-steps button')
  await steps.first().evaluate(el => el.scrollIntoView({ block: 'start' }))
  const pageY = () => page.evaluate(() => window.scrollY)
  const start = await pageY()
  await steps.nth(1).click()
  await expect(page).toHaveURL(/\?preview=direct$/)
  await expect(page.locator('#phase')).toHaveText('review')
  expect(await pageY()).toBe(start)
  await steps.nth(1).press('ArrowRight')
  await expect(steps.nth(2)).toBeFocused()
  expect(await pageY()).toBe(start)
  await page.locator('.caption [data-step="-1"]').click()
  await expect(page.locator('#phase')).toHaveText('review')
  expect(await pageY()).toBe(start)

  await page.locator('.terminal-screen').click()
  const image = page.locator('#zoom img')
  await image.evaluate(img => img.decode())
  await page.locator('.zoom-scroll').evaluate(el => el.scrollTo(180, 77))
  const position = () => page.evaluate(() => {
    const pane = document.querySelector('.zoom-scroll')
    const next = document.querySelector('#zoom [data-step="1"]')
    return [window.scrollY, pane.scrollLeft, pane.scrollTop, next.getBoundingClientRect().top]
  })
  const initial = await position()
  expect(initial.slice(1, 3)).toEqual([180, 77])
  for (const phase of ['run', 'assess', 'probe', 'repair', 'deliver', 'analytics', 'plan', 'review']) {
    await page.locator('#zoom [data-step="1"]').click()
    await expect(page.locator('#phase')).toHaveText(phase)
    await image.evaluate(img => img.decode())
    expect(await position()).toEqual(initial)
  }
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
    await expect(page.locator('#connection').getByRole('status')).toHaveText('Command copied')
    if (browserName === 'chromium') {
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(command)
    }
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(button).toBeFocused()
  }
})
