import { AnimatePresence, motion } from 'motion/react'
import { FlaskConical, Gavel, LayoutDashboard, Globe, PenLine, RotateCcw, X, KeyRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { reiniciarDemo } from '@/state/actions'
import { toast } from '@/state/store'

const VISTAS = [
  { to: '/', label: 'Sitio del campeonato', icon: Globe, desc: 'Inicio, categorías y reglamento' },
  { to: '/inscripcion', label: 'Inscripción', icon: PenLine, desc: 'Los 5 pasos, con carga del video' },
  { to: '/organizacion', label: 'Panel de la organización', icon: LayoutDashboard, desc: 'Inscripciones, jurado, ranking, finalistas y auditoría' },
  { to: '/jurado', label: 'Vista del jurado', icon: Gavel, desc: 'El lote de videos y el puntaje por criterio' },
  { to: '/login', label: 'Cuentas de demo', icon: KeyRound, desc: 'Entrá como organización, jurado o auditoría' },
]

/** Aviso fijo de que es un prototipo, con el acceso a las vistas y a las cuentas de demo. */
export function DemoPill() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="no-print fixed bottom-3 left-3 z-50 sm:bottom-4 sm:left-4">
      <AnimatePresence>
        {open && (
          <motion.div
            id="demo-panel"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ type: 'spring', duration: 0.3, bounce: 0.15 }}
            className="absolute bottom-14 left-0 w-[min(340px,calc(100vw-2rem))] origin-bottom-left rounded-3xl bg-surface p-4 text-fg shadow-[0_24px_60px_-20px_rgb(14_10_24/0.55)] ring-1 ring-line"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="titulo text-lg">Prototipo</p>
                <p className="mt-1 text-sm leading-snug text-muted">Propuesta del sitio, la inscripción y la plataforma del jurado. Los datos son de ejemplo y nada sale de este navegador.</p>
              </div>
              <button onClick={() => setOpen(false)} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-crema-2" aria-label="Cerrar">
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <ul className="mt-3 space-y-1">
              {VISTAS.map((v) => (
                <li key={v.to}>
                  <Link to={v.to} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-crema-2">
                    <v.icon className="size-5 shrink-0 text-rosa-texto" aria-hidden />
                    <span>
                      <span className="block text-sm font-bold">{v.label}</span>
                      <span className="block text-xs text-muted">{v.desc}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <button
              onClick={() => {
                reiniciarDemo()
                setOpen(false)
                toast('Listo: la demo volvió a los datos de ejemplo.', 'info')
              }}
              className="mt-2 flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold text-muted hover:bg-crema-2"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Reiniciar la demo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="demo-panel"
        className="flex h-10 w-10 items-center justify-center gap-2 rounded-full bg-tinta sm:h-11 sm:w-auto sm:px-4 text-xs font-bold tracking-wide text-crema uppercase shadow-[0_10px_30px_-10px_rgb(0_0_0/0.6)] ring-2 ring-amarillo/80 transition hover:bg-noche"
      >
        <FlaskConical className="size-4 text-amarillo" aria-hidden /> <span className="sr-only sm:not-sr-only">Prototipo · demo</span>
      </button>
    </div>
  )
}
