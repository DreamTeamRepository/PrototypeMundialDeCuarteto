/**
 * Los videos elegidos en la inscripción se guardan en IndexedDB (no entran en localStorage).
 * No salen del navegador: en el sitio real irían a un almacenamiento de archivos.
 */
const DB = 'mundial-cuarteto'
const STORE = 'videos'

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir()
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, modo).objectStore(STORE))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export const guardarVideo = (key: string, file: Blob) => tx('readwrite', (s) => s.put(file, key))
/** Sin IndexedDB (algunos modos privados) devuelve undefined: se muestra el aviso de video simulado. */
export const leerVideo = (key: string) => tx<Blob | undefined>('readonly', (s) => s.get(key)).catch(() => undefined)
export const borrarVideos = () => tx('readwrite', (s) => s.clear())

/** Duración del video leyendo sus metadatos en el navegador. Si no se puede leer (o tarda más de 8 s), devuelve 0. */
export function duracionDe(file: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    const fin = (segundos: number) => {
      clearTimeout(t)
      URL.revokeObjectURL(url)
      resolve(Number.isFinite(segundos) ? segundos : 0)
    }
    const t = setTimeout(() => fin(0), 8000)
    v.preload = 'metadata'
    v.onloadedmetadata = () => fin(v.duration)
    v.onerror = () => fin(0)
    v.src = url
  })
}
