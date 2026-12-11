import { EVENTO } from '@/data/evento'
import type { AdultoResponsable, Borrador, CategoriaId, Estado, Inscripcion, Integrante } from '@/data/types'
import { edadAl, esFechaValida } from '@/lib/fechas'
import { borrarVideos } from '@/lib/videos'
import { inscripcionRepetida } from './selectors'
import { getState, initialState, setState } from './store'

const integranteVacio = (): Integrante => ({ nombre: '', apellido: '', dni: '', nacimiento: '', email: '', celular: '', ciudad: '', provincia: '' })
export const responsableVacio = (): AdultoResponsable => ({ nombre: '', dni: '', vinculo: '', celular: '', autorizacion: '' })

export function nuevoBorrador(categoria: CategoriaId | null): Borrador {
  return {
    id: `b-${Date.now().toString(36)}`,
    categoria,
    nombrePareja: '',
    integrantes: [integranteVacio(), integranteVacio()],
    responsables: [null, null],
    video: null,
    aceptaciones: { reglamento: false, imagen: false, datos: false },
  }
}

/** Arranca o retoma la inscripción. Si llega con una categoría (desde un botón de categoría), esa manda. */
export function abrirBorrador(categoria: CategoriaId | null) {
  setState((s) => {
    if (!s.borrador) return { ...s, borrador: nuevoBorrador(categoria) }
    return categoria && s.borrador.categoria !== categoria ? { ...s, borrador: { ...s.borrador, categoria } } : s
  })
}

export function editarBorrador(fn: (b: Borrador) => Borrador) {
  setState((s) => (s.borrador ? { ...s, borrador: fn(s.borrador) } : s))
}

export const esMenor = (i: Integrante) => esFechaValida(i.nacimiento) && edadAl(i.nacimiento, EVENTO.final) < 18

/* Validaciones por paso: devuelven los errores por campo ("0.nombre", "r1.dni", "categoria"...). */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function erroresDatos(b: Borrador): Record<string, string> {
  const e: Record<string, string> = {}
  if (!b.categoria) e.categoria = 'Elegí la categoría.'
  b.integrantes.forEach((i, n) => {
    const k = (c: string) => `${n}.${c}`
    if (!i.nombre.trim()) e[k('nombre')] = 'Completá el nombre.'
    if (!i.apellido.trim()) e[k('apellido')] = 'Completá el apellido.'
    if (!/^\d{7,8}$/.test(i.dni.replace(/\D/g, ''))) e[k('dni')] = 'El DNI tiene 7 u 8 números.'
    if (!esFechaValida(i.nacimiento)) e[k('nacimiento')] = 'Completá la fecha de nacimiento.'
    else if (edadAl(i.nacimiento, EVENTO.final) < 8) e[k('nacimiento')] = 'Revisá la fecha de nacimiento.'
    if (!EMAIL.test(i.email.trim())) e[k('email')] = 'Revisá el mail.'
    if (i.celular.replace(/\D/g, '').length < 8) e[k('celular')] = 'Completá el celular con característica.'
    if (!i.ciudad.trim()) e[k('ciudad')] = 'Completá la ciudad.'
    if (!i.provincia) e[k('provincia')] = 'Elegí la provincia.'
    if (esMenor(i)) {
      const r = b.responsables[n]
      const kr = (c: string) => `r${n}.${c}`
      if (!r?.nombre.trim()) e[kr('nombre')] = 'Completá el nombre del adulto responsable.'
      if (!/^\d{7,8}$/.test((r?.dni ?? '').replace(/\D/g, ''))) e[kr('dni')] = 'El DNI tiene 7 u 8 números.'
      if (!r?.vinculo) e[kr('vinculo')] = 'Elegí el vínculo.'
      if ((r?.celular ?? '').replace(/\D/g, '').length < 8) e[kr('celular')] = 'Completá el celular.'
      if (!r?.autorizacion) e[kr('autorizacion')] = 'Adjuntá la autorización firmada.'
    }
  })
  return e
}

export const pasoCompleto = {
  1: (b: Borrador) => Object.keys(erroresDatos(b)).length === 0,
  2: (b: Borrador) => !!b.video,
  3: (b: Borrador) => b.aceptaciones.reglamento && b.aceptaciones.imagen && b.aceptaciones.datos,
}

/** Confirma la inscripción: pasa el borrador a la lista y devuelve la inscripción nueva. */
export function confirmarInscripcion(): Inscripcion | null {
  const { borrador: b, ultimoCodigo, inscripciones } = getState()
  if (!b || !b.categoria || !b.video || !pasoCompleto[1](b) || !pasoCompleto[3](b) || inscripcionRepetida(inscripciones, b)) return null
  const n = ultimoCodigo + 1
  const insc: Inscripcion = {
    id: b.id,
    codigo: `MBC-${String(n).padStart(4, '0')}`,
    categoria: b.categoria,
    nombrePareja: b.nombrePareja.trim(),
    integrantes: b.integrantes,
    responsables: b.integrantes.map((i, k) => (esMenor(i) ? b.responsables[k] : null)),
    video: b.video,
    aceptaciones: b.aceptaciones,
    creada: new Date().toISOString(),
    estado: 'recibida',
  }
  setState((s) => ({ ...s, inscripciones: [insc, ...s.inscripciones], borrador: null, ultimoCodigo: n }))
  return insc
}

/** Otra inscripción de la misma pareja, en la otra categoría: copia los datos y pide otro video. */
export function inscribirEnOtraCategoria(insc: Inscripcion) {
  const otra: CategoriaId = insc.categoria === 'pista' ? 'escenario' : 'pista'
  setState((s) => ({
    ...s,
    borrador: { ...nuevoBorrador(otra), nombrePareja: insc.nombrePareja, integrantes: insc.integrantes, responsables: insc.responsables },
  }))
}

export function cambiarEstado(id: string, estado: Estado) {
  setState((s) => ({ ...s, inscripciones: s.inscripciones.map((i) => (i.id === id ? { ...i, estado } : i)) }))
}

export function reiniciarDemo() {
  setState(() => initialState())
  void borrarVideos().catch(() => {})
}
