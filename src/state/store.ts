import { useSyncExternalStore } from 'react'
import { JURADOS_DEMO, seedEvaluacion, seedInscripciones } from '@/data/seed'
import type { Asignacion, Borrador, ConfigJurado, EntradaAuditoria, Evaluacion, Inscripcion, Jurado, Sesion } from '@/data/types'

/**
 * Estado de la demo. Vive en localStorage y se sincroniza entre pestañas: con la inscripción en una pestaña
 * y el panel de la organización en otra, la inscripción nueva aparece sola.
 */
export type DemoState = {
  version: number
  inscripciones: Inscripcion[]
  borrador: Borrador | null
  /** Contador para los códigos MBC-xxxx. */
  ultimoCodigo: number
  sesion: Sesion | null
  jurados: Jurado[]
  asignaciones: Asignacion[]
  evaluaciones: Evaluacion[]
  config: ConfigJurado
  auditoria: EntradaAuditoria[]
}

const KEY = 'mundial-cuarteto-demo'
const VERSION = 2

export function initialState(): DemoState {
  const hoy = new Date()
  const inscripciones = seedInscripciones(hoy)
  return {
    version: VERSION,
    inscripciones,
    borrador: null,
    ultimoCodigo: inscripciones.length,
    sesion: null,
    jurados: JURADOS_DEMO,
    ...seedEvaluacion(inscripciones, hoy),
    config: { juradosPorVideo: 2, umbral: 2.5, cupo: 8, normalizar: false },
  }
}

/** La sesión es de cada pestaña (sessionStorage): así se puede tener la organización en una y un jurado en otra. */
const KEY_SESION = `${KEY}-sesion`

function leerSesion(): Sesion | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_SESION) ?? 'null') as Sesion | null
  } catch {
    return null
  }
}

/** Lo compartido entre pestañas, tal como está guardado (sin la sesión). */
function persistido(): DemoState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed.version === VERSION) return parsed
    }
  } catch {
    /* estado corrupto: se arranca de cero */
  }
  return null
}

let state: DemoState = { ...(persistido() ?? initialState()), sesion: leerSesion() }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const getState = () => state

/**
 * Cambia el estado. Parte de lo último guardado (otra pestaña pudo haber escrito hace un instante), así no se pisan
 * cambios entre pestañas; la sesión es siempre la de esta pestaña.
 */
export function setState(fn: (s: DemoState) => DemoState) {
  const base = persistido()
  state = fn(base ? { ...base, sesion: state.sesion } : state)
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, sesion: null }))
    sessionStorage.setItem(KEY_SESION, JSON.stringify(state.sesion))
  } catch {
    /* sin espacio: la demo sigue en memoria */
  }
  emit()
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  state = { ...(persistido() ?? initialState()), sesion: state.sesion }
  emit()
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/**
 * Lee el estado. El selector se cachea por estado: puede devolver arrays nuevos sin que React entre en loop.
 */
export function useDemo<T>(select: (s: DemoState) => T): T {
  const cache = selectorCache(select)
  return useSyncExternalStore(subscribe, cache)
}

function selectorCache<T>(select: (s: DemoState) => T) {
  let lastState: DemoState | null = null
  let lastValue: T
  return () => {
    if (state !== lastState) {
      lastState = state
      lastValue = select(state)
    }
    return lastValue
  }
}

export { toast, useToasts, type Toast } from './toasts'
