import { CATEGORIAS } from '@/data/evento'
import type { Asignacion, Borrador, CategoriaId, ConfigJurado, Estado, Evaluacion, Inscripcion, Jurado } from '@/data/types'
import { normalize } from '@/lib/utils'

export const ESTADOS: Record<Estado, { nombre: string; orden: number }> = {
  recibida: { nombre: 'Recibida', orden: 0 },
  preseleccionada: { nombre: 'Preseleccionada', orden: 1 },
  finalista: { nombre: 'Finalista', orden: 2 },
  'no-seleccionada': { nombre: 'No seleccionada', orden: 3 },
}

export const nombreDePareja = (i: Pick<Inscripcion, 'integrantes' | 'nombrePareja'>) =>
  `${i.integrantes[0].nombre} ${i.integrantes[0].apellido} y ${i.integrantes[1].nombre} ${i.integrantes[1].apellido}`

export type Filtro = { categoria: CategoriaId | 'todas'; estado: Estado | 'todos'; q: string }

export function filtrar(lista: Inscripcion[], f: Filtro) {
  const q = normalize(f.q.trim())
  return lista.filter(
    (i) =>
      (f.categoria === 'todas' || i.categoria === f.categoria) &&
      (f.estado === 'todos' || i.estado === f.estado) &&
      (!q || normalize(`${i.codigo} ${nombreDePareja(i)} ${i.nombrePareja} ${i.integrantes[0].ciudad} ${i.integrantes[0].provincia}`).includes(q)),
  )
}

export function resumen(lista: Inscripcion[]) {
  const por = (c: CategoriaId) => lista.filter((i) => i.categoria === c).length
  return {
    total: lista.length,
    pista: por('pista'),
    escenario: por('escenario'),
    preseleccionadas: lista.filter((i) => i.estado === 'preseleccionada').length,
    finalistas: lista.filter((i) => i.estado === 'finalista').length,
    provincias: new Set(lista.flatMap((i) => i.integrantes.map((p) => p.provincia))).size,
  }
}

/** La misma pareja (los dos DNI, en cualquier orden) ya inscripta en esa categoría. */
export function inscripcionRepetida(lista: Inscripcion[], b: Pick<Borrador, 'categoria' | 'integrantes'>) {
  const dnis = (ii: Borrador['integrantes']) =>
    ii
      .map((i) => i.dni.replace(/\D/g, ''))
      .sort()
      .join('|')
  const clave = dnis(b.integrantes)
  return lista.find((i) => i.categoria === b.categoria && dnis(i.integrantes) === clave) ?? null
}

/* Una celda que empieza con = + - @ se ejecutaría como fórmula al abrir el CSV en Excel: se le antepone un apóstrofo. */
const csvCelda = (v: string | number) => {
  const s = typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v)
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** CSV con separador ";" (lo abre bien Excel en español). */
export function aCsv(lista: Inscripcion[]) {
  const cab = ['Código', 'Categoría', 'Estado', 'Pareja', 'Integrante 1', 'DNI 1', 'Nacimiento 1', 'Mail 1', 'Celular 1', 'Integrante 2', 'DNI 2', 'Nacimiento 2', 'Mail 2', 'Celular 2', 'Ciudad', 'Provincia', 'Menores', 'Video', 'Inscripción']
  const filas = lista.map((i) => {
    const [a, b] = i.integrantes
    return [
      i.codigo, CATEGORIAS[i.categoria].nombre, ESTADOS[i.estado].nombre, i.nombrePareja,
      `${a.nombre} ${a.apellido}`, a.dni, a.nacimiento, a.email, a.celular,
      `${b.nombre} ${b.apellido}`, b.dni, b.nacimiento, b.email, b.celular,
      a.ciudad, a.provincia, i.responsables.filter(Boolean).length, i.video.nombre, i.creada.slice(0, 10),
    ]
  })
  return '\uFEFF' + [cab, ...filas].map((f) => f.map(csvCelda).join(';')).join('\r\n')
}

/* Jurado y evaluación */

/** En la demo, el video de una inscripción nueva "se procesa" unos segundos antes de pasar al jurado. */
export const PROCESO_VIDEO_MS = 12000
export const videoListo = (i: Inscripcion, ahora = Date.now()) => !!i.ejemplo || ahora - Date.parse(i.creada) > PROCESO_VIDEO_MS

/** Nota de una evaluación: promedio de los criterios, de 1 a 10. */
export const notaDe = (e: Pick<Evaluacion, 'puntajes'>) => e.puntajes.reduce((a, b) => a + b, 0) / e.puntajes.length

export const formatNota = (n: number | null) => (n === null ? '—' : n.toFixed(2).replace('.', ','))

export type DatosEvaluacion = { asignaciones: Asignacion[]; evaluaciones: Evaluacion[]; config: ConfigJurado }

type Stats = { media: number; desvio: number }
const stats = (xs: number[]): Stats => {
  const media = xs.reduce((a, b) => a + b, 0) / (xs.length || 1)
  const desvio = Math.sqrt(xs.reduce((a, b) => a + (b - media) ** 2, 0) / (xs.length || 1))
  return { media, desvio }
}

/** Para normalizar: media y desvío de cada jurado y de todos juntos. */
function estadisticas(d: DatosEvaluacion) {
  const porJurado = new Map<string, number[]>()
  for (const e of d.evaluaciones) {
    const a = d.asignaciones.find((x) => x.id === e.asignacionId)
    if (a) porJurado.set(a.juradoId, [...(porJurado.get(a.juradoId) ?? []), notaDe(e)])
  }
  return { global: stats(d.evaluaciones.map(notaDe)), porJurado: new Map([...porJurado].map(([k, v]) => [k, stats(v)])) }
}

export type EstadoEvaluacion = 'procesando' | 'sin-asignar' | 'en-curso' | 'discrepancia' | 'completa'

export const ESTADOS_EVALUACION: Record<EstadoEvaluacion, string> = {
  procesando: 'Procesando video',
  'sin-asignar': 'Sin asignar',
  'en-curso': 'En evaluación',
  discrepancia: 'Discrepancia',
  completa: 'Evaluada',
}

export type Resultado = {
  estado: EstadoEvaluacion
  nota: number | null
  notas: { juradoId: string; nota: number; tercero: boolean }[]
  evaluadas: number
  requeridas: number
}

/** Cómo va la evaluación de una inscripción y su nota (promedio de los jurados, normalizado si está prendido). */
export function resultado(insc: Inscripcion, d: DatosEvaluacion, ahora = Date.now(), st = estadisticas(d)): Resultado {
  const vacio = { nota: null, notas: [], evaluadas: 0, requeridas: d.config.juradosPorVideo }
  if (!videoListo(insc, ahora)) return { estado: 'procesando', ...vacio }
  const activas = d.asignaciones.filter((a) => a.inscripcionId === insc.id && a.estado !== 'excusada')
  if (activas.length === 0) return { estado: 'sin-asignar', ...vacio }
  const notas = activas.flatMap((a) => {
    const e = d.evaluaciones.find((x) => x.asignacionId === a.id)
    if (!e) return []
    let nota = notaDe(e)
    const sj = st.porJurado.get(a.juradoId)
    if (d.config.normalizar && sj && sj.desvio > 0) nota = Math.max(1, Math.min(10, ((nota - sj.media) / sj.desvio) * st.global.desvio + st.global.media))
    return [{ juradoId: a.juradoId, nota, tercero: !!a.tercero }]
  })
  const requeridas = Math.max(activas.length, d.config.juradosPorVideo)
  const nota = notas.length ? notas.reduce((a, n) => a + n.nota, 0) / notas.length : null
  const tercerPendiente = activas.some((a) => a.tercero && a.estado === 'pendiente')
  const estado: EstadoEvaluacion = tercerPendiente ? 'discrepancia' : notas.length >= requeridas ? 'completa' : 'en-curso'
  return { estado, nota, notas, evaluadas: notas.length, requeridas }
}

/** Los dos primeros jurados difieren más que el umbral: hace falta un tercero. */
export function hayDiscrepancia(inscripcionId: string, d: DatosEvaluacion) {
  const notas = d.asignaciones
    .filter((a) => a.inscripcionId === inscripcionId && a.estado === 'evaluada' && !a.tercero)
    .map((a) => d.evaluaciones.find((e) => e.asignacionId === a.id))
    .filter((e): e is Evaluacion => !!e)
    .map(notaDe)
  return notas.length >= 2 && Math.max(...notas) - Math.min(...notas) > d.config.umbral
}

export type FilaRanking = { insc: Inscripcion; r: Resultado; puesto: number | null }

/** Ranking de una categoría: primero las evaluadas por nota, después las que siguen en evaluación. */
export function ranking(lista: Inscripcion[], categoria: CategoriaId, d: DatosEvaluacion, ahora = Date.now()): FilaRanking[] {
  const st = estadisticas(d)
  const filas = lista.filter((i) => i.categoria === categoria).map((insc) => ({ insc, r: resultado(insc, d, ahora, st) }))
  const completas = filas.filter((f) => f.r.estado === 'completa').sort((a, b) => (b.r.nota ?? 0) - (a.r.nota ?? 0))
  const resto = filas.filter((f) => f.r.estado !== 'completa').sort((a, b) => (b.r.nota ?? -1) - (a.r.nota ?? -1))
  return [...completas.map((f, n) => ({ ...f, puesto: n + 1 })), ...resto.map((f) => ({ ...f, puesto: null }))]
}

export function resultados(lista: Inscripcion[], d: DatosEvaluacion, ahora = Date.now()) {
  const st = estadisticas(d)
  return new Map(lista.map((i) => [i.id, resultado(i, d, ahora, st)]))
}

/** Avance de un jurado sobre su lote. */
export function avanceJurado(j: Jurado, asignaciones: Asignacion[]) {
  const suyas = asignaciones.filter((a) => a.juradoId === j.id)
  const activas = suyas.filter((a) => a.estado !== 'excusada')
  return {
    asignadas: activas.length,
    evaluadas: activas.filter((a) => a.estado === 'evaluada').length,
    pendientes: activas.filter((a) => a.estado === 'pendiente').length,
    excusas: suyas.length - activas.length,
  }
}

/** Jurado de la categoría con menos pendientes que todavía no tiene ese video (ni se excusó). */
export function juradoConMenosCarga(insc: Inscripcion, jurados: Jurado[], asignaciones: Asignacion[]) {
  const ya = new Set(asignaciones.filter((a) => a.inscripcionId === insc.id).map((a) => a.juradoId))
  const pendientes = (id: string) => asignaciones.filter((a) => a.juradoId === id && a.estado === 'pendiente').length
  return jurados.filter((j) => j.activo && j.categorias.includes(insc.categoria) && !ya.has(j.id)).sort((a, b) => pendientes(a.id) - pendientes(b.id) || a.id.localeCompare(b.id))[0] ?? null
}

/* Acta: CSV con la nota de cada jurado por inscripción. */
export function actaCsv(filas: FilaRanking[], jurados: Jurado[], categoria: CategoriaId) {
  const cab = ['Puesto', 'Código', 'Pareja', 'Estado de la evaluación', 'Nota', 'Notas por jurado', 'Estado']
  const nombre = (id: string) => jurados.find((j) => j.id === id)?.nombre ?? id
  const lineas = filas.map(({ insc, r, puesto }) => [
    puesto ?? '',
    insc.codigo,
    insc.nombrePareja || nombreDePareja(insc),
    ESTADOS_EVALUACION[r.estado],
    formatNota(r.nota),
    r.notas.map((n) => `${nombre(n.juradoId)}${n.tercero ? ' (tercero)' : ''}: ${formatNota(n.nota)}`).join(' / '),
    ESTADOS[insc.estado].nombre,
  ])
  return '\uFEFF' + [[`Acta de preselección · ${CATEGORIAS[categoria].nombre}`], cab, ...lineas].map((f) => f.map(csvCelda).join(';')).join('\r\n')
}
