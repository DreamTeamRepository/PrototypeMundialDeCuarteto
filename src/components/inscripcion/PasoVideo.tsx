import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, Film, RefreshCw, UploadCloud, XCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { VIDEO } from '@/data/evento'
import type { Borrador } from '@/data/types'
import { cn, formatDuracion, formatMB } from '@/lib/utils'
import { duracionDe, guardarVideo, leerVideo } from '@/lib/videos'
import { editarBorrador } from '@/state/actions'

type Subida = { nombre: string; bytes: number; progreso: number }

/** Paso 2 · Subir el video. Carga obligatoria, con barra de avance (simulada: el archivo no sale del navegador). */
export function PasoVideo({ b, error, onSubiendo }: { b: Borrador; error?: string; onSubiendo: (v: boolean) => void }) {
  const [subida, setSubida] = useState<Subida | null>(null)
  const subiendo = !!subida
  useEffect(() => onSubiendo(subiendo), [subiendo, onSubiendo])
  const [rechazo, setRechazo] = useState<string | null>(null)
  const [arrastrando, setArrastrando] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  // Vista previa del video ya cargado (vuelve a leerlo de IndexedDB si se recarga la página).
  const blobKey = b.video?.blobKey
  useEffect(() => {
    if (!blobKey) return
    let u: string | null = null
    void leerVideo(blobKey).then((blob) => {
      if (!blob) return
      u = URL.createObjectURL(blob)
      setUrl(u)
    })
    return () => {
      if (u) URL.revokeObjectURL(u)
      setUrl(null)
    }
  }, [blobKey])

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current)
      onSubiendo(false)
    },
    [onSubiendo],
  )

  async function elegir(file: File) {
    setRechazo(null)
    const tipoOk = VIDEO.formatos.includes(file.type) || /\.(mp4|mov|webm)$/i.test(file.name)
    if (!tipoOk) return setRechazo(`Ese archivo no es un video ${VIDEO.formatosTexto}.`)
    if (file.size > VIDEO.maxMB * 1048576) return setRechazo(`El video pesa ${formatMB(file.size)}: el máximo es ${VIDEO.maxMB} MB.`)
    // Algunos .mov no se pueden leer en el navegador (duración 0): se aceptan y los revisa la organización.
    const segundos = await duracionDe(file)
    if (segundos > VIDEO.maxSegundos + 1) return setRechazo(`El video dura ${formatDuracion(segundos)}: el máximo es ${formatDuracion(VIDEO.maxSegundos)}.`)

    // Subida simulada: avanza según el peso, entre 3 y 7 segundos.
    const total = Math.min(7000, 3000 + (file.size / 1048576) * 40)
    const inicio = Date.now()
    setSubida({ nombre: file.name, bytes: file.size, progreso: 0 })
    if (timer.current) clearInterval(timer.current)
    timer.current = window.setInterval(async () => {
      const p = Math.min(1, (Date.now() - inicio) / total)
      setSubida((s) => s && { ...s, progreso: p })
      if (p < 1) return
      clearInterval(timer.current!)
      timer.current = null
      const key = `${b.id}-${Date.now()}`
      await guardarVideo(key, file).catch(() => {})
      editarBorrador((x) => ({ ...x, video: { nombre: file.name, tipo: file.type || 'video/mp4', bytes: file.size, segundos, blobKey: key } }))
      setSubida(null)
    }, 120)
  }

  const cancelar = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
    setSubida(null)
  }

  const v = b.video
  return (
    <div className="space-y-6">
      <ul className="grid gap-3 rounded-2xl bg-surface p-5 text-sm ring-1 ring-line sm:grid-cols-3">
        <li>
          <span className="block font-bold">Duración</span>
          Hasta {VIDEO.maxSegundos / 60} minutos
        </li>
        <li>
          <span className="block font-bold">Formato</span>
          {VIDEO.formatosTexto}
        </li>
        <li>
          <span className="block font-bold">Peso máximo</span>
          {VIDEO.maxMB} MB
        </li>
        <li className="text-muted sm:col-span-3">
          La pareja completa, de cuerpo entero y en toma continua. Valores de ejemplo: <span className="pendiente">[los define el reglamento]</span>
        </li>
      </ul>

      <AnimatePresence mode="wait" initial={false}>
        {subida ? (
          <motion.div key="subiendo" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-[24px] border-2 border-tinta bg-surface p-6">
            <div className="flex items-center gap-3">
              <Film className="size-6 shrink-0 text-violeta-fuerte" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{subida.nombre}</p>
                <p className="text-sm text-muted">
                  Subiendo… {formatMB(subida.bytes * subida.progreso)} de {formatMB(subida.bytes)}
                </p>
              </div>
              <span className="titulo text-2xl tabular-nums">{Math.round(subida.progreso * 100)}%</span>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-crema-2" role="progressbar" aria-label="Avance de la subida" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(subida.progreso * 100)}>
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#ff872d,#ff2d7a,#7a3cf5)] transition-[width] duration-150 ease-linear" style={{ width: `${subida.progreso * 100}%` }} />
            </div>
            <button type="button" onClick={cancelar} className="mt-4 text-sm font-semibold underline underline-offset-4">
              Cancelar
            </button>
          </motion.div>
        ) : v ? (
          <motion.div key="listo" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="overflow-hidden rounded-[24px] border-2 border-ok bg-surface">
            {url ? (
              <video src={url} controls playsInline className="aspect-video w-full bg-tinta object-contain" aria-label={`Vista previa: ${v.nombre}`} />
            ) : (
              <div className="grid aspect-video place-items-center bg-tinta text-center text-crema/80">
                <p className="px-6 text-sm">
                  <Film className="mx-auto mb-2 size-8 text-amarillo" aria-hidden />
                  Video de ejemplo (simulado): no hay archivo para reproducir.
                </p>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 p-5">
              <CheckCircle2 className="size-6 shrink-0 text-ok" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{v.nombre}</p>
                <p className="text-sm text-muted">
                  {formatMB(v.bytes)}
                  {v.segundos > 0 && ` · ${formatDuracion(v.segundos)}`} · Subido
                </p>
              </div>
              <label htmlFor="video-input" className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border-2 border-line px-4 text-sm font-bold hover:border-tinta">
                <RefreshCw className="size-4" aria-hidden /> Cambiar video
              </label>
            </div>
          </motion.div>
        ) : (
          <motion.label
            key="vacio"
            htmlFor="video-input"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => {
              e.preventDefault()
              setArrastrando(true)
            }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => {
              e.preventDefault()
              setArrastrando(false)
              const f = e.dataTransfer.files[0]
              if (f) void elegir(f)
            }}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center rounded-[24px] border-[3px] border-dashed px-6 py-14 text-center transition-colors',
              arrastrando ? 'border-violeta bg-violeta/10' : error || rechazo ? 'border-danger bg-danger-soft/40' : 'border-line bg-surface hover:border-tinta',
            )}
          >
            <UploadCloud className="size-12 text-violeta-fuerte" aria-hidden />
            <span className="titulo mt-4 text-2xl">Subí el video de su baile</span>
            <span className="mt-2 text-muted">Arrastralo acá o tocá para elegirlo desde el celular o la compu.</span>
            <span className="mt-5 inline-flex h-11 items-center rounded-full bg-tinta px-5 text-sm font-bold text-amarillo">Elegir video</span>
          </motion.label>
        )}
      </AnimatePresence>
      <input
        id="video-input"
        type="file"
        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
        className="sr-only"
        aria-label="Elegir video"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void elegir(f)
        }}
      />

      {(rechazo || (error && !v && !subida)) && (
        <p className="flex items-center gap-2 font-semibold text-danger" role="alert">
          <XCircle className="size-5 shrink-0" aria-hidden /> {rechazo ?? error}
        </p>
      )}

      {!v && !subida && (
        <button
          type="button"
          onClick={() => editarBorrador((x) => ({ ...x, video: { nombre: 'video-de-ejemplo.mp4', tipo: 'video/mp4', bytes: 186 * 1048576, segundos: 142 } }))}
          className="text-sm font-semibold text-muted underline underline-offset-4 hover:text-fg"
        >
          No tengo un video a mano: simular uno (demo)
        </button>
      )}
    </div>
  )
}
