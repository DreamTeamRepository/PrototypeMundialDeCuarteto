import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Dato } from '@/components/ui/Pendiente'
import { EVENTO } from '@/data/evento'
import { ANUNCIO } from '@/lib/modo'
import { CtaInscripcion } from './CtaInscripcion'

/** Cinta amarilla: "Todo el país baila cuarteto · <fecha> · San Francisco, Córdoba", en movimiento continuo. */
export function Cinta() {
  const items = ['Todo el país baila cuarteto', EVENTO.fechaCorta, EVENTO.ciudad]
  const fila = (oculta: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={oculta || undefined}>
      {[...items, ...items].map((t, i) => (
        <li key={i} className="flex items-center gap-8 pr-8 text-[15px] font-black tracking-[0.01em] whitespace-nowrap uppercase sm:text-xl">
          {t}
          <span className="size-3 rounded-full bg-rosa" aria-hidden />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="overflow-hidden bg-amarillo py-3.5 text-tinta sm:py-4">
      <p className="sr-only">{items.join(' · ')}</p>
      <div className="animate-cinta flex w-max" aria-hidden>
        {fila(false)}
        {fila(true)}
      </div>
    </div>
  )
}

/** "¿Listos para subir a la pista?": bloque de cierre con la inscripción y el enlace al reglamento. */
export function CtaFinal() {
  return (
    <section aria-labelledby="cta-final" className="no-print bg-[linear-gradient(100deg,#ff872d_0%,#ff2d7a_42%,#e0186a_55%,#7a3cf5_100%)] text-white">
      <div className="frame flex flex-col items-center py-20 text-center sm:py-24">
        <h2 id="cta-final" className="titulo text-[clamp(2.5rem,7vw,4.6rem)] drop-shadow-[0_2px_12px_rgb(120_0_60/0.35)]">
          ¿Listos para
          <br />
          subir a la <span className="serif-acento text-[1.08em]">pista</span>?
        </h2>
        <CtaInscripcion
          variant="tinta"
          size="lg"
          className="mt-9"
          anuncio={
            <>
              Leé el reglamento <ArrowRight className="size-5" aria-hidden />
            </>
          }
        >
          Inscríbete aquí <ArrowRight className="size-5" aria-hidden />
        </CtaInscripcion>
        <p className="mt-5 rounded-full bg-tinta/25 px-4 py-1.5 text-sm font-medium">
          {ANUNCIO ? (
            <>
              Inscripciones desde <Dato valor={EVENTO.aperturaConvocatoria} falta="fecha a definir" />
            </>
          ) : (
            <>
              Bases y condiciones:{' '}
              <Link to="/reglamento" className="font-bold underline decoration-2 underline-offset-4 hover:decoration-amarillo">
                leé el reglamento
              </Link>
            </>
          )}
        </p>
      </div>
    </section>
  )
}

/** Encabezado de sección: kicker + título con una palabra destacada. */
export function TituloSeccion({ kicker, id, children, claro = false }: { kicker: string; id: string; children: React.ReactNode; claro?: boolean }) {
  return (
    <div>
      <p className={claro ? 'kicker text-amarillo' : 'kicker text-rosa-texto'}>{kicker}</p>
      <h2 id={id} className="titulo mt-3 text-[clamp(2.3rem,5.6vw,4rem)]">
        {children}
      </h2>
    </div>
  )
}
