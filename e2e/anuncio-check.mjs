// Verifica la landing de anuncio (pnpm build:anuncio): sin enlaces a /inscripcion ni /organizacion, sin la marca de demo,
// redirecciones de las rutas viejas, axe, y capturas a e2e/capturas/anuncio/. Uso: node anuncio-check.mjs [baseUrl]
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = process.argv[2] ?? 'http://localhost:5194'
const out = path.join(import.meta.dirname, 'capturas', 'anuncio')
await mkdir(out, { recursive: true })
// CHROME: ruta a un Chrome propio (opcional). Si no está, usa el de Playwright (`npx playwright install chromium`).
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const fallas = []
for (const [ancho, alto] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: ancho, height: alto } })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => fallas.push(`[${ancho}] pageerror: ${e.message}`))
  for (const ruta of ['/', '/categorias', '/reglamento']) {
    await page.goto(base + ruta, { waitUntil: 'networkidle' })
    await page.waitForTimeout(600)
    const malos = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')).filter((h) => /\/(inscripcion|organizacion)/.test(h)))
    if (malos.length) fallas.push(`[${ancho}] ${ruta}: enlaces a ${malos.join(', ')}`)
    const texto = await page.innerText('body')
    for (const t of ['Prototipo · demo', 'Inscríbete aquí', 'Reiniciar la demo']) if (texto.includes(t)) fallas.push(`[${ancho}] ${ruta}: aparece "${t}"`)
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).exclude('iframe').analyze()
    for (const v of r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))) fallas.push(`[${ancho}] ${ruta}: axe ${v.id} (${v.nodes.length})`)
    await page.screenshot({ path: path.join(out, `${ancho}${ruta === '/' ? '-inicio' : ruta.replace('/', '-')}.png`), fullPage: ruta === '/' })
  }
  for (const vieja of ['/inscripcion', '/organizacion']) {
    await page.goto(base + vieja, { waitUntil: 'networkidle' })
    if (new URL(page.url()).pathname !== '/') fallas.push(`[${ancho}] ${vieja} no redirige a / (${page.url()})`)
  }
  await ctx.close()
}
await browser.close()
console.log(fallas.length ? `FALLAS:\n${fallas.join('\n')}` : 'OK: sin enlaces a la inscripción, sin marca de demo, redirecciones y axe en orden')
process.exit(fallas.length ? 1 : 0)
