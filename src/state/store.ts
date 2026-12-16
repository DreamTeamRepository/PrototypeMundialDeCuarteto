import { useSyncExternalStore } from 'react'
import { JURADOS_DEMO, seedEvaluacion, seedInscripciones } from '@/data/seed'
import type { Asignacion, Borrador, ConfigJurado, EntradaAuditoria, Evaluacion, Inscripcion, Jurado, Sesion } from '@/data/types'

/**
 * Estado de la demo. Vive en localStorage y se sincroniza entre pestañas: con la inscripción en una pestaña
 * y el panel de la organización en otra, la inscripción nueva aparece sola.
 */
export type Toast = { id: number; texto: string; tono?: 'ok' | 'info' }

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

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed.version === VERSION) return parsed
    }
  } catch {
    /* estado corrupto: se arranca de cero */
  }
  return initialState()
}

let state: DemoState = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const getState = () => state

export function setState(fn: (s: DemoState) => DemoState) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* sin espacio: la demo sigue en memoria */
  }
  emit()
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  state = load()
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

/* Toasts: fuera del estado persistido. */
let toasts: Toast[] = []
const toastListeners = new Set<() => void>()
export function toast(texto: string, tono: Toast['tono'] = 'ok') {
  const t = { id: Date.now() + Math.random(), texto, tono }
  toasts = [...toasts, t]
  toastListeners.forEach((l) => l())
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id)
    toastListeners.forEach((l) => l())
  }, 4200)
}
export function useToasts() {
  return useSyncExternalStore(
    (l) => {
      toastListeners.add(l)
      return () => toastListeners.delete(l)
    },
    () => toasts,
  )
}
