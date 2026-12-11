import { CATEGORIAS } from '@/data/evento'
import type { Borrador, CategoriaId, Estado, Inscripcion } from '@/data/types'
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
