// Usage: node scripts/shot.mjs name:selector-or-id[:progress][:width] ...   Captures sections for visual review.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { execSync } from 'node:child_process'
let pw
try { pw = createRequire(import.meta.url)('playwright') } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/x.js')('playwright') }
mkdirSync('shots', { recursive: true })
const url = process.env.URL ?? 'http://127.0.0.1:5199/'
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
await Promise.all(process.argv.slice(2).map(async (arg) => {
  const [name, id, at = '0', w = '1440', act = ''] = arg.split(':')
  const p = await b.newPage({ viewport: { width: +w, height: +w < 600 ? 844 : 860 } })
  p.on('pageerror', (e) => console.log(name, 'ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(name, 'console', m.text().slice(0, 300)))
  await p.goto(url); await p.waitForSelector('#' + id, { state: 'attached', timeout: 40000 }); await p.waitForTimeout(1500)
  for (let k = 0; k < 2; k++) { await p.evaluate(([id, at]) => { const e = document.getElementById(id); scrollTo(0, e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * +at) }, [id, at]); await p.waitForTimeout(1200) }
  if (act && act !== "x") { for (const a of act.split('|')) { await p.getByRole('button', { name: a }).first().click(); await p.waitForTimeout(900) } }
  await p.waitForTimeout(700); await p.screenshot({ path: `shots/${name}.png` })
  const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log(name, 'overflow', o)
}))
await b.close()
