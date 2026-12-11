import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const formatMB = (bytes: number) => `${(bytes / 1048576).toFixed(bytes < 10 * 1048576 ? 1 : 0).replace('.', ',')} MB`

export const formatDuracion = (seg: number) => `${Math.floor(seg / 60)}:${String(Math.round(seg % 60)).padStart(2, '0')}`

/** "[a definir]" dentro de un texto → partes para mostrar el pendiente resaltado. */
export const partirPendientes = (texto: string) =>
  texto.split(/(\[[^\]]+\])/).filter(Boolean).map((p) => ({ texto: p, pendiente: p.startsWith('[') }))
