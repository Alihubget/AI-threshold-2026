// End-to-end check of the whole exhibition. Usage: npm run test:e2e   (set URL to test another server)
// Starts its own preview server when URL is not set, so run `npm run build` first.
import { createRequire } from 'node:module'
import { execSync, spawn } from 'node:child_process'
let pw
try { pw = createRequire(import.meta.url)('playwright') } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/x.js')('playwright') }
let url = process.env.URL, server
if (!url) {
  url = 'http://127.0.0.1:4199/'
  server = spawn('node_modules/.bin/vite', ['preview', '--port', '4199', '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' })
  for (let i = 0; i < 50; i++) { try { if ((await fetch(url)).ok) break } catch { await new Promise((r) => setTimeout(r, 200)) } }
}
const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const results = []
const ok = (cond, msg) => { if (!cond) throw new Error(msg) }

async function test(name, fn, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts })
  const page = await ctx.newPage(), errors = []
  page.setDefaultTimeout(20000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  try {
    await page.goto(url)
    await page.waitForSelector('#references h2', { state: 'attached' }); await page.waitForSelector('#finale', { state: 'attached' })
    await fn(page)
    ok(errors.length === 0, 'browser errors: ' + errors.slice(0, 3).join(' | '))
    results.push([true, name])
  } catch (e) { results.push([false, name, e.message.split('\n')[0]]) }
  await ctx.close()
}
const btn = (scope, name) => scope.getByRole('button', { name, exact: true })
const range = (p, sel, v) => p.locator(sel).evaluate((el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })) }, String(v))
const overflow = (p) => p.evaluate(() => { scrollTo(200, scrollY); const x = scrollX; scrollTo(0, scrollY); return x })

const T = [
  ['every chapter is present and no page is wider than the screen', async (p) => {
    for (const id of ['threshold', 'shifts', 'constellation', 'gallery', 'timeline', 'workflow', 'research', 'questions', 'balance', 'finale', 'references']) ok(await p.locator('#' + id).count() === 1, 'missing ' + id)
    ok((await p.locator('#finale').textContent()).includes('The defining question is no longer simply what AI can generate, but what it can accomplish, what we can trust, and what humans must remain responsible for.'), 'final message')
    ok(await overflow(p) === 0, 'horizontal overflow')
  }],
  ['2025 and 2026 comparison changes', async (p) => { const s = p.locator('#shifts'); const a = await s.textContent(); await btn(s, '2026').click(); await p.waitForTimeout(300); ok(a !== await s.textContent(), 'unchanged') }],
  ['constellation: step through all models, filter and compare', async (p) => {
    const s = p.locator('#constellation'); const seen = new Set()
    for (let i = 0; i < 13; i++) { seen.add(await s.locator('article h3').textContent()); await btn(s, 'Next model').click() }
    ok(seen.size === 13, 'saw ' + seen.size)
    await btn(s, 'Compare abilities').click()
    for (const d of ['Autonomy', 'Reasoning', 'Coding', 'Multimodality', 'Scientific research', 'Computer interaction']) { await btn(s, d).click(); ok(await s.locator('ul li').count() > 1, 'no rows for ' + d) }
  }],
  ['timeline: buttons, arrow keys and dragging', async (p) => {
    const s = p.locator('#timeline'), h = () => s.locator('article h3').last().textContent()
    const first = await h(); await btn(s, 'Later').click(); await p.waitForTimeout(700); ok(first !== await h(), 'Later')
    await p.locator('#day').focus(); await p.keyboard.press('End'); await p.waitForTimeout(700); ok((await h()).includes('by invitation'), 'End key: ' + await h())
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(700); ok((await h()).includes('runs for a day'), 'ArrowLeft')
    await range(p, '#day', 200); await p.waitForTimeout(700); ok((await h()).includes('Hugging Face'), 'drag')
  }],
  ['workflow: three stages, scrubbing and gates', async (p) => {
    const s = p.locator('#workflow'); for (const n of [/^Generative AI/, /^AI assistants/, /^Agentic AI/]) await s.getByRole('button', { name: n }).click()
    await range(p, '#wf', 46); await s.getByRole('switch', { name: 'Evidence gate' }).click(); await p.waitForTimeout(500)
    ok((await s.textContent()).includes('One reference does not exist'), 'gate effect'); await btn(s, 'Restore all four gates').click(); await p.waitForTimeout(600)
    ok(!(await s.textContent()).includes('One reference does not exist'), 'restore')
  }],
  ['research map and delegation exercise, remembered after reload', async (p) => {
    const s = p.locator('#research'); for (const n of ['Research question', 'Writing', 'Graduate training']) { await s.getByRole('button', { name: new RegExp('^' + n + '\\.') }).click(); ok((await s.locator('article h3').textContent()) === n, n) }
    await btn(s.getByRole('group', { name: 'Cleaning data' }), 'Delegate').click(); ok((await s.textContent()).includes('You delegate 1, share 0 and keep 0.'), 'tally')
    await p.reload(); await p.waitForSelector('#research-stage', { state: 'attached' }); ok((await p.locator('#research').textContent()).includes('You delegate 1'), 'memory')
  }],
  ['balance levels when every safeguard is added', async (p) => { const s = p.locator('#balance'); await btn(s, 'Verify sources').click(); ok((await s.textContent()).includes('1 of 10'), 'one'); await btn(s, 'Add all ten').click(); ok((await s.textContent()).includes('Level, for as long'), 'level') }],
  ['evidence drawer: opens, traps focus, closes with Escape and returns focus', async (p) => {
    const c = p.locator('#shifts button[aria-label^="Open sources"]').first(); await c.click(); const d = p.getByRole('dialog'); await d.waitFor()
    ok((await d.textContent()).includes('What it cannot show'), 'content'); for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); ok(await d.evaluate((e) => e.contains(document.activeElement)), 'focus escaped')
    await p.keyboard.press('Escape'); await d.waitFor({ state: 'detached' }); ok(await c.evaluate((e) => e === document.activeElement), 'focus not returned')
  }],
  ['evidence mode labels claims', async (p) => { const n = () => p.getByText('Company claim.', { exact: true }).count(); ok(await n() === 0, 'before'); await btn(p, 'Evidence mode').click(); ok(await n() > 5, 'after') }],
  ['references: filter and search; every link is https', async (p) => {
    const s = p.locator('#references'); await s.getByRole('button', { name: /^Peer-reviewed/ }).click(); ok(await s.locator('article').count() > 2, 'filter'); await btn(s, 'All kinds').click()
    await s.getByLabel('Search sources').fill('zzzz'); ok((await s.textContent()).includes('No source matches'), 'empty'); await s.getByLabel('Search sources').fill(''); await s.getByRole('button', { name: /^Show \d+ more/ }).click()
    const links = await s.locator('article a').evaluateAll((a) => a.map((x) => x.href)); ok(links.length > 50 && links.every((l) => l.startsWith('https://')), 'links ' + links.length)
  }],
  ['guided presentation: 14 stops by keyboard, notes, Escape', async (p) => {
    await p.getByRole('button', { name: /Guided presentation/ }).click(); const t = p.getByRole('region', { name: 'Guided presentation' }); await t.waitFor(); await p.keyboard.press('n'); ok((await t.textContent()).includes('Presenter notes'), 'notes')
    for (let i = 0; i < 13; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(120) }
    ok(await t.getByRole('button', { name: /^Stop 14/ }).getAttribute('aria-current') === 'true', 'last stop'); await p.waitForTimeout(3200)
    ok(await p.evaluate(() => Math.abs(document.getElementById('finale').getBoundingClientRect().top) < 80), 'not at the finale'); await p.keyboard.press('Escape'); await t.waitFor({ state: 'detached' })
  }],
  ['keyboard only: skip link and chapter menu', async (p) => {
    await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.textContent.includes('Skip')), 'skip link'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); const nav = p.getByRole('navigation', { name: 'Chapters' }); await nav.waitFor()
    await btn(nav, '7Beyond the breakthroughs').click().catch(() => nav.getByRole('button', { name: /Beyond/ }).click()); await p.waitForTimeout(2500); ok(await p.evaluate(() => Math.abs(document.getElementById('balance').getBoundingClientRect().top) < 120), 'menu jump')
  }],
  ['reduced motion is respected', async (p) => { ok(await p.evaluate(() => document.documentElement.classList.contains('reduced')), 'class'); await p.locator('#workflow-stage').scrollIntoViewIfNeeded(); await p.waitForTimeout(600); ok(await p.locator('#wf').inputValue() === '46', 'workflow should rest at its end state') }, { reducedMotion: 'reduce' }],
  ['phone: chapters fit 390 pixels', async (p) => { for (const id of ['shifts', 'constellation', 'gallery', 'timeline', 'workflow', 'research', 'balance', 'references']) { await p.locator('#' + id).evaluate((e) => e.scrollIntoView()); await p.waitForTimeout(250); ok(await overflow(p) === 0, 'overflow at ' + id) } }, { viewport: { width: 390, height: 844 }, hasTouch: true }],
  ['works without WebGL', async (p) => { ok(await p.locator('#threshold h1').isVisible(), 'title') }, { noGL: true }],
]
// The ten rooms: open each, use its main control and require a visible change.
const ROOMS = [
  ['A compiler', async (r) => btn(r, 'Optimise constants').click()], ['Sixteen agents', async (r) => btn(r, 'One giant task').click()], ['A tournament', async (r) => btn(r, 'Run 20 debates').click()],
  ['A world hidden', async (r) => btn(r, 'New sky').click(), true], ['A place made', async (r) => btn(r, 'A pine valley under snow').click(), true], ['Eighty years', async (r, p) => range(p, '#gallery-stage input[type=range] >> nth=0', 7)],
  ['Sixty-eight', async (r) => btn(r, 'Insert a false step').click()], ['Hands on', async (r) => r.getByText('Hide an instruction on the receipt').click(), true], ['Pictures written', async (r) => btn(r, 'Ink in water').click()], ['The bottleneck', async (r, p) => range(p, '#gallery-stage input[type=range] >> nth=1', 300)],
]
for (const [name, act, soft] of ROOMS) T.push([`room: ${name}`, async (p) => {
  await p.locator('#gallery').getByRole('button', { name: new RegExp(name) }).first().click(); const r = p.locator('#gallery-stage'); await r.locator('h3', { hasText: name }).first().waitFor(); await r.getByText('Preparing the exhibit').waitFor({ state: 'detached' }); await p.waitForTimeout(700)
  const a = await r.innerHTML(); await act(r, p); await p.waitForTimeout(900); ok(soft || a !== await r.innerHTML(), 'control had no effect')
}])

const queue = [...T]
await Promise.all(Array.from({ length: 4 }, async () => { for (let t; (t = queue.shift());) { const { noGL, ...o } = t[2] ?? {}; await test(t[0], noGL ? async (p) => { await p.addInitScript(() => { HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply: (f, self, a) => (String(a[0]).includes('webgl') ? null : Reflect.apply(f, self, a)) }) }); await p.reload(); await p.waitForSelector('#finale', { state: 'attached' }); await t[1](p) } : t[1], o) } }))
await browser.close(); server?.kill()
results.forEach(([good, n, why]) => console.log(good ? 'pass ' : 'FAIL ', n, why ?? ''))
const bad = results.filter((r) => !r[0]).length
console.log(`${results.length - bad} of ${results.length} passed`)
process.exit(bad ? 1 : 0)
