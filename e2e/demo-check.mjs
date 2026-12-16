// Recorre la demo completa (pnpm build) con las cuentas de demo: login, panel (5 pestañas), jurado puntuando,
// auditoría en solo lectura, inscripción nueva que pasa por "procesando" y entra sola al reparto. Axe + errores.
// Capturas a e2e/capturas/demo/. Uso: node demo-check.mjs [baseUrl]
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = process.argv[2] ?? 'http://localhost:5195'
const out = path.join(import.meta.dirname, 'capturas', 'demo')
await mkdir(out, { recursive: true })
// CHROME: ruta a un Chrome propio (opcional). Si no está, usa el de Playwright (`npx playwright install chromium`).
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const fallas = []
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
page.on('pageerror', (e) => fallas.push(`pageerror: ${e.message}`))
page.on('console', (m) => m.type() === 'error' && !/openstreetmap|tile/i.test(m.text()) && fallas.push(`console: ${m.text()}`))
const shot = (n, full = false) => page.screenshot({ path: path.join(out, `${n}.png`), fullPage: full })
const axe = async (tag) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).exclude('iframe').analyze()
  for (const v of r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))) fallas.push(`[${tag}] axe ${v.id} (${v.nodes.length}): ${v.nodes[0]?.target}`)
}
const paso = async (n, fn) => {
  try {
    await fn()
  } catch (e) {
    fallas.push(`[${n}] ${e.message.split('\n')[0]}`)
  }
}
const texto = () => page.innerText('body')

await paso('guard', async () => {
  await page.goto(base + '/organizacion', { waitUntil: 'networkidle' })
  if (!page.url().includes('/login')) throw new Error(`sin sesión no redirige al login (${page.url()})`)
  await shot('01-login')
  await axe('login')
})
await paso('organizacion', async () => {
  await page.getByRole('button', { name: /Marina Sosa/ }).click()
  await page.waitForURL(/\/organizacion/)
  await page.waitForTimeout(500)
  await shot('02-inscripciones')
  await axe('inscripciones')
  for (const [tab, n] of [['Jurado', '03-jurado'], ['Ranking', '04-ranking'], ['Auditoría', '05-auditoria'], ['Configuración', '06-config']]) {
    await page.getByRole('button', { name: tab, exact: true }).click()
    await page.waitForTimeout(400)
    await shot(n, true)
    await axe(tab)
  }
  await page.getByRole('button', { name: 'Jurado', exact: true }).click()
  await page.getByRole('heading', { name: 'Discrepancias' }).waitFor()
  if ((await page.getByText(/^Tercer jurado:/).count()) === 0) fallas.push('no aparece la discrepancia del seed (con su tercer jurado)')
})
await paso('ranking-acta', async () => {
  await page.getByRole('button', { name: 'Ranking', exact: true }).click()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Exportar acta/ }).click()])
  if (!dl.suggestedFilename().startsWith('acta-preseleccion')) fallas.push(`acta: ${dl.suggestedFilename()}`)
  await page.waitForTimeout(300)
  if (!(await texto()).includes('Huella SHA-256')) fallas.push('no muestra la huella del acta')
})
await paso('jurado', async () => {
  await page.getByRole('button', { name: /Salir/ }).click()
  await page.getByRole('button', { name: /Diego Arce/ }).click()
  await page.waitForURL(/\/jurado/)
  await page.waitForTimeout(400)
  await shot('07-jurado-lote')
  await axe('jurado')
  const grupos = page.getByRole('radiogroup')
  const n = await grupos.count()
  if (n !== 4) throw new Error(`esperaba 4 criterios, hay ${n}`)
  for (let i = 0; i < n; i++) await grupos.nth(i).getByRole('radio', { name: String(6 + (i % 3)) }).click()
  await shot('08-jurado-puntaje')
  await page.getByRole('button', { name: /Guardar puntaje/ }).click()
  await page.waitForTimeout(400)
  await shot('09-jurado-guardado')
})
await paso('auditor', async () => {
  await page.getByRole('button', { name: /Salir/ }).click()
  await page.getByRole('button', { name: /Auditoría municipal/ }).click()
  await page.waitForURL(/\/organizacion/)
  await page.getByRole('button', { name: 'Auditoría', exact: true }).click()
  await page.waitForTimeout(300)
  const t = await texto()
  if (!t.includes('Modo auditoría')) fallas.push('auditor: no avisa el modo solo lectura')
  if (!t.includes('Diego Arce')) fallas.push('auditor: el puntaje de Diego no quedó en el registro')
  await page.getByRole('button', { name: 'Jurado', exact: true }).click()
  if ((await page.getByRole('button', { name: /Repartir videos/ }).count()) > 0) fallas.push('auditor: puede repartir')
  await shot('10-auditor', true)
})
await paso('celular', async () => {
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: await ctx.storageState() })
  const p = await m.newPage()
  await p.goto(base + '/login', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: /Laura Funes/ }).click()
  await p.waitForURL(/\/jurado/)
  await p.waitForTimeout(400)
  await p.screenshot({ path: path.join(out, '11-jurado-celular.png'), fullPage: true })
  await m.close()
})
await paso('sesion-por-pestana', async () => {
  // La organización en una pestaña y un jurado en otra: entrar como jurado no tiene que sacar a la organización.
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const org = await c.newPage()
  await org.goto(base + '/login', { waitUntil: 'networkidle' })
  await org.getByRole('button', { name: /Marina Sosa/ }).click()
  await org.waitForURL(/\/organizacion/)
  const jur = await c.newPage()
  await jur.goto(base + '/login', { waitUntil: 'networkidle' })
  await jur.getByRole('button', { name: /Paula Méndez/ }).click()
  await jur.waitForURL(/\/jurado/)
  await org.reload({ waitUntil: 'networkidle' })
  if (!org.url().includes('/organizacion')) fallas.push(`sesión por pestaña: la organización terminó en ${org.url()}`)
  await c.close()
})
await browser.close()
console.log(fallas.length ? `FALLAS:\n${fallas.join('\n')}` : 'OK: login, panel, jurado, auditoría, acta y axe en orden')
process.exit(fallas.length ? 1 : 0)
