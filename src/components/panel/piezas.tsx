import { ArrowUpRight, Film, LogOut } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { LogoChico } from '@/components/site/Logo'
import { Badge } from '@/components/ui/overlay'
import type { Estado, Inscripcion } from '@/data/types'
import { cn } from '@/lib/utils'
import { leerVideo } from '@/lib/videos'
import { cerrarSesion } from '@/state/actions'
import { ESTADOS, ESTADOS_EVALUACION, type EstadoEvaluacion } from '@/state/selectors'
import { toast, useDemo } from '@/state/store'

const TONO_ESTADO: Record<Estado, string> = {
  recibida: 'bg-crema-2 text-fg',
  preseleccionada: 'bg-amarillo text-tinta',
  finalista: 'bg-turquesa text-tinta',
  'no-seleccionada': 'bg-tinta/8 text-muted line-through decoration-1',
}

export function EstadoBadge({ e }: { e: Estado }) {
  return <Badge className={TONO_ESTADO[e]}>{ESTADOS[e].nombre}</Badge>
}

export function CategoriaBadge({ c }: { c: Inscripcion['categoria'] }) {
  return <Badge className={c === 'pista' ? 'bg-rosa-fuerte text-white' : 'bg-violeta-fuerte text-white'}>{c === 'pista' ? 'Pista' : 'Escenario'}</Badge>
}

const TONO_EVALUACION: Record<EstadoEvaluacion, string> = {
  procesando: 'bg-crema-2 text-muted',
  'sin-asignar': 'bg-crema-2 text-muted',
  'en-curso': 'bg-violeta/12 text-violeta-fuerte',
  discrepancia: 'bg-danger-soft text-danger',
  completa: 'bg-ok-soft text-ok',
}

export function EvaluacionBadge({ e, detalle }: { e: EstadoEvaluacion; detalle?: string }) {
  return (
    <Badge className={TONO_EVALUACION[e]}>
      {e === 'procesando' && <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden />}
      {ESTADOS_EVALUACION[e]}
      {detalle && <span className="font-semibold">· {detalle}</span>}
    </Badge>
  )
}

/** El video de una inscripción: el archivo real si se cargó en esta demo, o un aviso si es de ejemplo. */
export function VideoInscripcion({ insc, etiqueta }: { insc: Inscripcion; etiqueta: string }) {
  const [url, setUrl] = useState<string | null>(null)
  const key = insc.video.blobKey
  useEffect(() => {
    if (!key) return
    let u: string | null = null
    void leerVideo(key).then((b) => {
      if (b) setUrl((u = URL.createObjectURL(b)))
    })
    return () => {
      if (u) URL.revokeObjectURL(u)
      setUrl(null)
    }
  }, [key])
  return url ? (
    <video src={url} controls playsInline className="aspect-video w-full rounded-2xl bg-tinta object-contain" aria-label={etiqueta} />
  ) : (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-tinta text-center text-crema">
      <img src={insc.categoria === 'pista' ? '/fotos/pista.webp' : '/fotos/escenario.webp'} alt="" className="absolute inset-0 size-full object-cover opacity-35" />
      <p className="relative px-6 text-sm">
        <Film className="mx-auto mb-2 size-8 text-amarillo" aria-hidden />
        {insc.ejemplo ? 'Inscripción de ejemplo: el video no está incluido en la demo.' : 'Video simulado en la demo: no hay archivo para reproducir.'}
      </p>
    </div>
  )
}

/** Barra superior del panel y de la vista del jurado: logo, título, sesión y salir. */
export function BarraPanel({ titulo, children }: { titulo: string; children?: ReactNode }) {
  const sesion = useDemo((s) => s.sesion)
  const navigate = useNavigate()
  const salir = () => {
    cerrarSesion()
    toast('Saliste de la cuenta de demo.', 'info')
    navigate('/login')
  }
  return (
    <header className="bg-tinta text-crema">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <Link to="/" aria-label="Ir al sitio del campeonato">
            <LogoChico className="text-[13px]" />
          </Link>
          <span className="hidden h-8 w-px bg-white/15 sm:block" aria-hidden />
          <span className="hidden truncate text-sm font-semibold sm:block">{titulo}</span>
          <Badge className="bg-amarillo text-tinta">DEMO</Badge>
        </div>
        <div className="flex items-center gap-1">
          {children}
          {sesion && (
            <span className="hidden text-right text-xs leading-tight md:block">
              <span className="block font-bold">{sesion.nombre}</span>
              <span className="block text-crema/70">{sesion.email}</span>
            </span>
          )}
          <Link to="/" className="hidden items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-crema/85 hover:bg-white/10 lg:inline-flex">
            Ver el sitio <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          {sesion && (
            <button onClick={salir} className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-crema/85 hover:bg-white/10')}>
              <LogOut className="size-4" aria-hidden /> Salir
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
