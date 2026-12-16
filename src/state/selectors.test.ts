import { describe, expect, it } from 'vitest'
import { JURADOS_DEMO, seedInscripciones } from '@/data/seed'
import type { Asignacion, ConfigJurado, Evaluacion, Inscripcion } from '@/data/types'
import { hayDiscrepancia, juradoConMenosCarga, notaDe, ranking, resultado, videoListo, type DatosEvaluacion } from './selectors'

const HOY = new Date('2026-12-16T12:00:00Z')
const base = seedInscripciones(HOY)[0]
const insc = (id: string, extra: Partial<Inscripcion> = {}): Inscripcion => ({ ...base, id, codigo: id, categoria: 'pista', ...extra })
const config: ConfigJurado = { juradosPorVideo: 2, umbral: 2.5, cupo: 2, normalizar: false }
let n = 0
const asig = (inscripcionId: string, juradoId: string, extra: Partial<Asignacion> = {}): Asignacion => ({
  id: `a${++n}`,
  inscripcionId,
  juradoId,
  creada: HOY.toISOString(),
  estado: 'pendiente',
  ...extra,
})
const ev = (a: Asignacion, puntajes: number[]): Evaluacion => {
  a.estado = 'evaluada'
  return { asignacionId: a.id, puntajes, comentario: '', fecha: HOY.toISOString() }
}
const datos = (asignaciones: Asignacion[], evaluaciones: Evaluacion[], c: Partial<ConfigJurado> = {}): DatosEvaluacion => ({ asignaciones, evaluaciones, config: { ...config, ...c } })

describe('nota y estado de la evaluación', () => {
  it('la nota es el promedio de los criterios', () => {
    expect(notaDe({ puntajes: [8, 7, 9, 8] })).toBe(8)
  })

  it('un video nuevo queda "procesando" unos segundos y después pasa', () => {
    const nueva = insc('n', { ejemplo: false, creada: HOY.toISOString() })
    expect(videoListo(nueva, HOY.getTime() + 1000)).toBe(false)
    expect(videoListo(nueva, HOY.getTime() + 60_000)).toBe(true)
    expect(resultado(nueva, datos([], []), HOY.getTime() + 1000).estado).toBe('procesando')
  })

  it('sin asignar, en curso y evaluada', () => {
    const i = insc('i')
    expect(resultado(i, datos([], [])).estado).toBe('sin-asignar')
    const a1 = asig('i', 'j-1')
    const a2 = asig('i', 'j-2')
    const e1 = ev(a1, [8, 8, 8, 8])
    expect(resultado(i, datos([a1, a2], [e1]))).toMatchObject({ estado: 'en-curso', evaluadas: 1, requeridas: 2, nota: 8 })
    const e2 = ev(a2, [6, 6, 6, 6])
    expect(resultado(i, datos([a1, a2], [e1, e2]))).toMatchObject({ estado: 'completa', nota: 7 })
  })

  it('una excusa no cuenta como jurado', () => {
    const i = insc('i')
    const a1 = asig('i', 'j-1', { estado: 'excusada', motivoExcusa: 'Conozco a la pareja' })
    const a2 = asig('i', 'j-2')
    const r = resultado(i, datos([a1, a2], [ev(a2, [7, 7, 7, 7])]))
    expect(r).toMatchObject({ estado: 'en-curso', evaluadas: 1, requeridas: 2 })
  })
})

describe('discrepancias', () => {
  it('detecta cuando los dos primeros difieren más que el umbral', () => {
    const a1 = asig('i', 'j-1')
    const a2 = asig('i', 'j-2')
    const evs = [ev(a1, [9, 9, 9, 9]), ev(a2, [5, 5, 5, 5])]
    expect(hayDiscrepancia('i', datos([a1, a2], evs))).toBe(true)
    expect(hayDiscrepancia('i', datos([a1, a2], evs, { umbral: 5 }))).toBe(false)
  })

  it('con el tercer jurado pendiente queda en "discrepancia" y al evaluar promedia los tres', () => {
    const i = insc('i')
    const a1 = asig('i', 'j-1')
    const a2 = asig('i', 'j-2')
    const a3 = asig('i', 'j-4', { tercero: true })
    const evs = [ev(a1, [9, 9, 9, 9]), ev(a2, [5, 5, 5, 5])]
    expect(resultado(i, datos([a1, a2, a3], evs)).estado).toBe('discrepancia')
    const r = resultado(i, datos([a1, a2, a3], [...evs, ev(a3, [7, 7, 7, 7])]))
    expect(r).toMatchObject({ estado: 'completa', evaluadas: 3, nota: 7 })
  })
})

describe('normalización', () => {
  it('compensa a un jurado que puntúa más duro', () => {
    // j-2 puntúa siempre 2 puntos menos que j-1 en dos parejas iguales.
    const a = [asig('x', 'j-1'), asig('x', 'j-2'), asig('y', 'j-1'), asig('y', 'j-2')]
    const evs = [ev(a[0], [9, 9, 9, 9]), ev(a[1], [7, 7, 7, 7]), ev(a[2], [7, 7, 7, 7]), ev(a[3], [5, 5, 5, 5])]
    const x = insc('x')
    const sin = resultado(x, datos(a, evs))
    const con = resultado(x, datos(a, evs, { normalizar: true }))
    const notaJ2 = (r: typeof sin) => r.notas.find((n) => n.juradoId === 'j-2')!.nota
    expect(notaJ2(sin)).toBe(7)
    expect(notaJ2(con)).toBeGreaterThan(7)
  })
})

describe('ranking', () => {
  it('ordena las evaluadas por nota y deja abajo, sin puesto, las que siguen en evaluación', () => {
    const lista = [insc('a'), insc('b'), insc('c'), insc('d', { categoria: 'escenario' })]
    const as = [asig('a', 'j-1'), asig('a', 'j-2'), asig('b', 'j-1'), asig('b', 'j-2'), asig('c', 'j-1'), asig('c', 'j-2')]
    const evs = [ev(as[0], [6, 6, 6, 6]), ev(as[1], [6, 6, 6, 6]), ev(as[2], [9, 9, 9, 9]), ev(as[3], [8, 8, 8, 8]), ev(as[4], [10, 10, 10, 10])]
    const r = ranking(lista, 'pista', datos(as, evs))
    expect(r.map((f) => [f.insc.id, f.puesto])).toEqual([
      ['b', 1],
      ['a', 2],
      ['c', null],
    ])
  })
})

describe('reparto', () => {
  it('elige al jurado de la categoría con menos pendientes que todavía no tiene el video', () => {
    const i = insc('i', { categoria: 'escenario' })
    // Jurados de escenario: j-1, j-3, j-4. j-1 ya lo tiene; j-3 tiene dos pendientes y j-4 ninguno.
    const as = [asig('i', 'j-1'), asig('otra', 'j-3'), asig('otra2', 'j-3')]
    expect(juradoConMenosCarga(i, JURADOS_DEMO, as)?.id).toBe('j-4')
  })

  it('no repite a un jurado que se excusó ni usa jurados de otra categoría', () => {
    const i = insc('i', { categoria: 'escenario' })
    const as = [asig('i', 'j-1', { estado: 'excusada' }), asig('i', 'j-3'), asig('i', 'j-4')]
    expect(juradoConMenosCarga(i, JURADOS_DEMO, as)).toBeNull()
  })
})
