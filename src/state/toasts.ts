import { useSyncExternalStore } from 'react'

/* Toasts: fuera del estado persistido, en su propio módulo para que la landing no cargue el store de la demo. */
export type Toast = { id: number; texto: string; tono?: 'ok' | 'info' }

let toasts: Toast[] = []
const listeners = new Set<() => void>()

export function toast(texto: string, tono: Toast['tono'] = 'ok') {
  const t = { id: Date.now() + Math.random(), texto, tono }
  toasts = [...toasts, t]
  listeners.forEach((l) => l())
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id)
    listeners.forEach((l) => l())
  }, 4200)
}

export function useToasts() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => toasts,
  )
}
