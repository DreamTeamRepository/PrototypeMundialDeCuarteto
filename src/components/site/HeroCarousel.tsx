import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Dato } from '@/components/ui/Pendiente'
import { EVENTO } from '@/data/evento'
import { HERO } from '@/data/fotos'
import { ANUNCIO } from '@/lib/modo'
import { cn } from '@/lib/utils'
import { CtaInscripcion } from './CtaInscripcion'
import { LogoEvento } from './Logo'

const INTERVALO = 6000

/** Portada: fotos del campeonato pasando solas (flechas y puntitos) con el logo, fecha, lugar y la inscripción encima. */
export function HeroCarousel() {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  const [pausa, setPausa] = useState(false)
  const [hover, setHover] = useState(false)
  // Mientras pasa solo no se anuncia cada foto; se anuncia cuando la persona usa los controles.
  const [manual, setManual] = useState(false)
  const ir = useCallback((n: number) => setI((n + HERO.length) % HERO.length), [])
  const elegir = (n: number) => {
    setManual(true)
    ir(n)
  }

  useEffect(() => {
    if (pausa || hover || reduce) return
    const t = setTimeout(() => ir(i + 1), INTERVALO)
    return () => clearTimeout(t)
  }, [i, pausa, hover, reduce, ir])

  return (
    <section aria-roledescription="carrusel" aria-label="Portada" className="relative isolate min-h-[100svh] overflow-hidden bg-tinta text-crema" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <AnimatePresence initial={false}>
        <motion.img
          key={i}
          src={HERO[i].src}
          alt=""
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.1, ease: 'easeOut' }, scale: { duration: 7, ease: 'linear' } }}
          className="absolute inset-0 -z-20 size-full object-cover"
          fetchPriority={i === 0 ? 'high' : undefined}
        />
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(14_10_24/0.92)_0%,rgb(14_10_24/0.7)_45%,rgb(14_10_24/0.25)_100%),linear-gradient(0deg,rgb(14_10_24/0.95)_0%,transparent_40%)]" />
      <p className="sr-only" aria-live={manual ? 'polite' : 'off'}>
        Foto {i + 1} de {HERO.length}: {HERO[i].alt}
      </p>

      <div className="frame relative flex min-h-[100svh] max-w-[1240px] flex-col justify-center pt-24 pb-32 sm:pt-28 sm:pb-24">
        <motion.div initial={{ opacity: 0, y: 24, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: 'spring', duration: 0.9, bounce: 0.35 }} className="origin-bottom-left">
          <h1>
            <LogoEvento className="w-[min(84vw,24rem)] -ml-[2%] sm:w-[clamp(22rem,38vw,32rem)]" />
          </h1>
        </motion.div>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:gap-3">
          <div className="rounded-2xl border border-white/15 bg-tinta/70 px-4 py-2.5 backdrop-blur-sm sm:px-5 sm:py-3">
            <p className="text-[11px] font-bold tracking-[0.25em] text-amarillo uppercase">Fecha</p>
            <p className="titulo mt-1 text-lg sm:text-2xl">{EVENTO.fechaLarga}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-tinta/70 px-4 py-2.5 backdrop-blur-sm sm:px-5 sm:py-3">
            <p className="text-[11px] font-bold tracking-[0.25em] text-amarillo uppercase">Lugar</p>
            <p className="titulo mt-1 text-lg sm:text-2xl">
              {EVENTO.lugar} · {EVENTO.ciudad}
            </p>
          </div>
        </div>

        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-crema/90 sm:text-xl">{EVENTO.descripcion}</p>

        <div className="on-dark mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <CtaInscripcion
            id="hero-cta"
            size="lg"
            anuncio={
              <>
                Conocé las bases <ArrowRight className="size-5" aria-hidden />
              </>
            }
          >
            Inscríbete aquí <ArrowRight className="size-5" aria-hidden />
          </CtaInscripcion>
          <p className="text-sm leading-snug text-crema/80">
            {ANUNCIO ? 'Inscripciones desde' : 'Convocatoria abierta hasta'}
            <br />
            <Dato valor={ANUNCIO ? EVENTO.aperturaConvocatoria : EVENTO.cierreConvocatoria} falta="fecha a definir" />
          </p>
        </div>
      </div>

      <div className="no-print absolute inset-x-0 bottom-6">
        <div className="frame flex max-w-[1240px] items-center justify-end gap-3">
          <span className="mr-2 hidden text-xs text-crema/60 sm:block">Fotos de ejemplo</span>
          <button onClick={() => setPausa((p) => !p)} className="grid size-9 place-items-center rounded-full border border-white/25 bg-tinta/40 hover:bg-tinta/70" aria-label={pausa ? 'Reanudar el carrusel' : 'Pausar el carrusel'}>
            {pausa ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
          </button>
          <div className="flex items-center gap-2" role="group" aria-label="Elegir foto">
            {HERO.map((h, n) => (
              <button key={h.src} onClick={() => elegir(n)} aria-label={`Foto ${n + 1}`} aria-current={n === i || undefined} className="grid h-9 place-items-center px-0.5">
                <span className={cn('block h-2 rounded-full transition-all duration-300', n === i ? 'w-9 bg-amarillo' : 'w-2 bg-white/50 hover:bg-white/80')} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <button onClick={() => elegir(i - 1)} className="no-print absolute top-1/2 left-3 hidden size-14 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-tinta/40 hover:bg-tinta/70 lg:grid" aria-label="Foto anterior">
        <ChevronLeft className="size-6" aria-hidden />
      </button>
      <button onClick={() => elegir(i + 1)} className="no-print absolute top-1/2 right-3 hidden size-14 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-tinta/40 hover:bg-tinta/70 lg:grid" aria-label="Foto siguiente">
        <ChevronRight className="size-6" aria-hidden />
      </button>
    </section>
  )
}
