import { CATEGORIAS, EVENTO } from '@/data/evento'
import type { AdultoResponsable, Asignacion, Borrador, CategoriaId, ConfigJurado, Estado, Inscripcion, Integrante, Sesion } from '@/data/types'
import { edadAl, esFechaValida } from '@/lib/fechas'
import { borrarVideos } from '@/lib/videos'
import { ESTADOS, hayDiscrepancia, inscripcionRepetida, juradoConMenosCarga, videoListo } from './selectors'
import { getState, initialState, setState, type DemoState } from './store'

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

/** Cambio de estado a mano desde la ficha. Queda en el registro; las finalistas se confirman en el ranking. */
export function cambiarEstado(id: string, estado: Estado) {
  setState((s) => {
    const insc = s.inscripciones.find((i) => i.id === id)
    if (!insc || insc.estado === estado) return s
    return conAuditoria({ ...s, inscripciones: s.inscripciones.map((i) => (i.id === id ? { ...i, estado } : i)) }, 'Cambio de estado', `${insc.codigo}: ${ESTADOS[insc.estado].nombre} → ${ESTADOS[estado].nombre}`)
  })
}

export function reiniciarDemo() {
  setState(() => initialState())
  void borrarVideos().catch(() => {})
}

/* Sesión, jurado y evaluación */

const usuario = (s: DemoState) => (s.sesion ? `${s.sesion.nombre}${s.sesion.rol === 'organizacion' ? ' (organización)' : ''}` : 'Sistema')

/** Agrega una fila al registro de auditoría (solo se agregan, nunca se editan ni se borran). */
const conAuditoria = (s: DemoState, accion: string, detalle: string, quien = usuario(s)): DemoState => ({
  ...s,
  auditoria: [{ id: `au-${Date.now().toString(36)}-${s.auditoria.length}`, fecha: new Date().toISOString(), usuario: quien, accion, detalle }, ...s.auditoria],
})

export function iniciarSesion(sesion: Sesion) {
  setState((s) => conAuditoria({ ...s, sesion }, 'Ingreso', `${sesion.nombre} entró como ${sesion.rol === 'organizacion' ? 'organización' : sesion.rol}`, sesion.nombre))
}

export function cerrarSesion() {
  setState((s) => ({ ...s, sesion: null }))
}

/** Asigna un jurado a una inscripción y lo deja en el registro. */
function asignar(s: DemoState, insc: Inscripcion, juradoId: string, tercero = false, quien = 'Sistema'): DemoState {
  const a: Asignacion = { id: `as-${Date.now().toString(36)}-${s.asignaciones.length}`, inscripcionId: insc.id, juradoId, creada: new Date().toISOString(), estado: 'pendiente', tercero }
  const nombre = s.jurados.find((j) => j.id === juradoId)?.nombre ?? juradoId
  return conAuditoria({ ...s, asignaciones: [...s.asignaciones, a] }, tercero ? 'Tercer jurado' : 'Asignación automática', `${insc.codigo} → ${nombre}`, quien)
}

/**
 * Reparto automático: cada video listo queda con N jurados de su categoría, eligiendo al que tiene menos pendientes.
 * Devuelve cuántas asignaciones nuevas hizo.
 */
export function repartir(quien = 'Sistema') {
  let nuevas = 0
  setState((s0) => {
    let s = s0
    for (const insc of s.inscripciones) {
      if (!videoListo(insc)) continue
      const activas = () => s.asignaciones.filter((a) => a.inscripcionId === insc.id && a.estado !== 'excusada' && !a.tercero).length
      while (activas() < s.config.juradosPorVideo) {
        const j = juradoConMenosCarga(insc, s.jurados, s.asignaciones)
        if (!j) break
        s = asignar(s, insc, j.id, false, quien)
        nuevas++
      }
    }
    return s
  })
  return nuevas
}

/** El jurado guarda (o corrige) su puntaje. Si los dos primeros difieren más que el umbral, se suma un tercero. */
export function puntuar(asignacionId: string, puntajes: number[], comentario: string) {
  setState((s0) => {
    const a = s0.asignaciones.find((x) => x.id === asignacionId)
    const insc = a && s0.inscripciones.find((i) => i.id === a.inscripcionId)
    if (!a || !insc) return s0
    const corrige = s0.evaluaciones.some((e) => e.asignacionId === asignacionId)
    let s: DemoState = {
      ...s0,
      asignaciones: s0.asignaciones.map((x) => (x.id === asignacionId ? { ...x, estado: 'evaluada' } : x)),
      evaluaciones: [...s0.evaluaciones.filter((e) => e.asignacionId !== asignacionId), { asignacionId, puntajes, comentario, fecha: new Date().toISOString() }],
    }
    s = conAuditoria(s, corrige ? 'Corrección de puntaje' : 'Puntaje', `${insc.codigo}: ${puntajes.join(' · ')}`)
    const yaTieneTercero = s.asignaciones.some((x) => x.inscripcionId === insc.id && x.tercero)
    if (!yaTieneTercero && hayDiscrepancia(insc.id, s)) {
      const j = juradoConMenosCarga(insc, s.jurados, s.asignaciones)
      if (j) s = asignar(s, insc, j.id, true)
    }
    return s
  })
}

/** El jurado se excusa (conoce a la pareja, por ejemplo) y el video pasa a otro. Devuelve si hubo reemplazo. */
export function excusarse(asignacionId: string, motivo: string) {
  let reemplazo = false
  setState((s0) => {
    const a = s0.asignaciones.find((x) => x.id === asignacionId)
    const insc = a && s0.inscripciones.find((i) => i.id === a.inscripcionId)
    if (!a || !insc) return s0
    let s = conAuditoria({ ...s0, asignaciones: s0.asignaciones.map((x) => (x.id === asignacionId ? { ...x, estado: 'excusada', motivoExcusa: motivo } : x)) }, 'Excusa', `${insc.codigo}: ${motivo}`)
    const j = juradoConMenosCarga(insc, s.jurados, s.asignaciones)
    reemplazo = !!j
    s = j ? asignar(s, insc, j.id, !!a.tercero) : conAuditoria(s, 'Falta jurado', `${insc.codigo}: no queda ningún jurado de ${CATEGORIAS[insc.categoria].nombre.toLowerCase()} para reemplazar`, 'Sistema')
    return s
  })
  return reemplazo
}

export function altaJurado(nombre: string, email: string, categorias: CategoriaId[]) {
  setState((s) =>
    conAuditoria(
      { ...s, jurados: [...s.jurados, { id: `j-${Date.now().toString(36)}`, nombre, email, categorias, activo: true }] },
      'Alta de jurado',
      `${nombre} (${categorias.map((c) => CATEGORIAS[c].nombre).join(' y ')}) · invitación a ${email}`,
    ),
  )
}

const NOMBRES_CONFIG: Record<keyof ConfigJurado, string> = { juradosPorVideo: 'Jurados por video', umbral: 'Umbral de discrepancia', cupo: 'Cupo por categoría', normalizar: 'Normalización' }

export function cambiarConfig(config: ConfigJurado) {
  setState((s) => {
    const antes = s.config
    const cambios = (Object.keys(config) as (keyof ConfigJurado)[]).filter((k) => config[k] !== antes[k]).map((k) => `${NOMBRES_CONFIG[k]}: ${String(antes[k])} → ${String(config[k])}`)
    return cambios.length ? conAuditoria({ ...s, config }, 'Configuración', cambios.join(' · ')) : s
  })
}

/** Confirma las finalistas de una categoría. Si se aparta del ranking, el motivo es obligatorio y queda registrado. */
export function confirmarFinalistas(categoria: CategoriaId, ids: string[], motivo: string) {
  setState((s) => {
    const codigos = s.inscripciones.filter((i) => ids.includes(i.id)).map((i) => i.codigo)
    const inscripciones = s.inscripciones.map((i) => (i.categoria !== categoria ? i : { ...i, estado: ids.includes(i.id) ? ('finalista' as const) : i.estado === 'finalista' ? ('recibida' as const) : i.estado }))
    return conAuditoria({ ...s, inscripciones }, 'Finalistas confirmadas', `${CATEGORIAS[categoria].nombre}: ${codigos.join(', ')}${motivo ? ` · Motivo: ${motivo}` : ''}`)
  })
}

/** Lo que en el sitio real hace el servidor: cuando un video termina de procesarse, entra al reparto. */
export function tickDemo() {
  // Solo la pestaña que se está mirando: así dos pestañas no reparten a la vez.
  if (document.visibilityState !== 'visible') return
  const s = getState()
  const faltan = s.inscripciones.some((i) => videoListo(i) && s.asignaciones.filter((a) => a.inscripcionId === i.id && a.estado !== 'excusada').length === 0)
  if (faltan) repartir()
}
