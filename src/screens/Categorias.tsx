import { motion } from 'motion/react'
import { ArrowRight, BookOpen, Check } from 'lucide-react'
import { CtaFinal } from '@/components/site/bloques'
import { CtaInscripcion } from '@/components/site/CtaInscripcion'
import { ButtonLink } from '@/components/ui/button'
import { Dato } from '@/components/ui/Pendiente'
import { CATEGORIAS, EVENTO, type Categoria } from '@/data/evento'
import { aparece, conDemora } from '@/lib/motion'
import { cn } from '@/lib/utils'


function BloqueCategoria({ c, invertido }: { c: Categoria; invertido?: boolean }) {
  const rosa = c.id === 'pista'
  return (
    <section id={c.id} aria-labelledby={`${c.id}-titulo`} className="scroll-mt-[76px] py-16 sm:py-24">
      <div className={cn('frame grid items-center gap-10 md:grid-cols-2 md:gap-14', invertido && 'md:[&>*:first-child]:order-2')}>
        <motion.div {...aparece} className="relative">
          <div aria-hidden className={cn('absolute -inset-3 -z-10 rounded-[36px]', rosa ? '-rotate-2 bg-rosa' : 'rotate-2 bg-violeta')} />
          <img src={c.foto} alt={rosa ? 'Muchas parejas bailando a la vez en una plaza' : 'Pareja bailando sola en un escenario iluminado'} loading="lazy" className="aspect-[7/5] w-full rounded-[28px] object-cover" />
          <span className="absolute bottom-4 left-4 rounded-full bg-tinta/80 px-3 py-1 text-xs font-semibold text-crema backdrop-blur">Foto de ejemplo</span>
        </motion.div>
        <motion.div {...conDemora(0.08)}>
          <p className={cn('kicker', rosa ? 'text-rosa-texto' : 'text-violeta-fuerte')}>Categoría {c.numero}</p>
          <h2 id={`${c.id}-titulo`} className="titulo mt-3 text-[clamp(2.4rem,5vw,3.6rem)]">
            {c.nombre}
          </h2>
          <p className="mt-5 text-xl leading-snug font-semibold">{c.corta}</p>
          <p className="mt-4 text-lg leading-relaxed text-muted">{c.queEs}</p>
          <h3 className="mt-8 text-sm font-bold tracking-[0.18em] uppercase">Qué evalúa el jurado</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {c.evalua.map((e) => (
              <li key={e} className="flex items-start gap-2">
                <Check className={cn('mt-1 size-4 shrink-0', rosa ? 'text-rosa-texto' : 'text-violeta-fuerte')} aria-hidden /> {e}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">
            Criterios de ejemplo: <span className="pendiente">[a confirmar en las bases]</span>
          </p>
          <p className="mt-5 text-sm">
            <span className="font-bold">Rangos de edad:</span> <Dato valor={EVENTO.rangosEdad} falta="a definir según las bases" />
          </p>
          <CtaInscripcion
            to={`/inscripcion?categoria=${c.id}`}
            variant={rosa ? 'rosa' : 'tinta'}
            className="mt-8"
            anuncio={
              <>
                Ver los requisitos en las bases <ArrowRight className="size-4" aria-hidden />
              </>
            }
          >
            Inscribirme en {rosa ? 'pista' : 'escenario'} <ArrowRight className="size-4" aria-hidden />
          </CtaInscripcion>
        </motion.div>
      </div>
    </section>
  )
}

const FILAS: { k: keyof Categoria['comparativa']; label: string }[] = [
  { k: 'formato', label: 'Formato' },
  { k: 'parejas', label: 'Parejas en pista' },
  { k: 'musica', label: 'Música' },
  { k: 'estilo', label: 'Estilo' },
]

/** Página 2 · Categorías. Una sola página con las dos categorías, una debajo de la otra. */
export function Categorias() {
  const { pista, escenario } = CATEGORIAS
  return (
    <>
      <header className="relative isolate overflow-hidden bg-tinta pt-40 pb-20 text-crema sm:pt-48 sm:pb-28">
        <img src="/fotos/salon.webp" alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-60" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0e0a18_5%,rgb(14_10_24/0.55))]" />
        <div className="frame">
          <p className="kicker text-amarillo">Categorías</p>
          <h1 className="titulo mt-3 text-[clamp(3rem,8vw,5.6rem)]">
            Dos formas de <span className="serif-acento text-amarillo">competir</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-relaxed text-crema/90">En la ronda con otras nueve parejas o solos en el escenario. Elegí la tuya, o anotate en las dos.</p>
          <nav aria-label="Categorías" className="mt-8 flex flex-wrap gap-3">
            <a href="#pista" className="rounded-full bg-rosa-fuerte px-5 py-2.5 text-sm font-bold text-white hover:brightness-110">
              1 · Cuarteto de pista
            </a>
            <a href="#escenario" className="rounded-full bg-violeta px-5 py-2.5 text-sm font-bold text-white hover:brightness-110">
              2 · Cuarteto de escenario
            </a>
          </nav>
        </div>
      </header>

      <BloqueCategoria c={pista} />
      <div className="frame">
        <div className="h-px bg-line" />
      </div>
      <BloqueCategoria c={escenario} invertido />

      <section aria-labelledby="comparativa-titulo" className="bg-crema-2 py-16 sm:py-24">
        <div className="frame">
          <p className="kicker text-rosa-texto">Comparativa rápida</p>
          <h2 id="comparativa-titulo" className="titulo mt-3 text-[clamp(2.2rem,5vw,3.4rem)]">
            ¿En cuál te <span className="serif-acento text-rosa-texto">anotás</span>?
          </h2>
          <div className="mt-10 overflow-hidden rounded-[28px] bg-surface shadow-[0_20px_50px_-30px_rgb(14_10_24/0.5)]">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">Comparativa entre Cuarteto de pista y Cuarteto de escenario</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[28%] px-4 py-4 sm:px-7">
                    <span className="sr-only">Aspecto</span>
                  </th>
                  <th scope="col" className="bg-rosa-fuerte px-4 py-4 text-white sm:px-7">
                    <span className="titulo text-base sm:text-xl">Pista</span>
                  </th>
                  <th scope="col" className="bg-violeta px-4 py-4 text-white sm:px-7">
                    <span className="titulo text-base sm:text-xl">Escenario</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {FILAS.map((f) => (
                  <tr key={f.k} className="border-t border-line">
                    <th scope="row" className="px-4 py-4 text-xs font-bold tracking-[0.14em] text-muted uppercase sm:px-7">
                      {f.label}
                    </th>
                    <td className="px-4 py-4 font-semibold sm:px-7 sm:text-lg">{pista.comparativa[f.k]}</td>
                    <td className="px-4 py-4 font-semibold sm:px-7 sm:text-lg">{escenario.comparativa[f.k]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="reglamento-cta" className="py-16 sm:py-24">
        <div className="frame">
          <div className="flex flex-col items-start gap-6 rounded-[32px] bg-amarillo p-8 text-tinta sm:flex-row sm:items-center sm:justify-between sm:p-12">
            <div className="flex items-start gap-5">
              <BookOpen className="mt-1 size-10 shrink-0" aria-hidden />
              <div>
                <h2 id="reglamento-cta" className="titulo text-[clamp(1.8rem,4vw,2.6rem)]">
                  Conocé nuestro reglamento
                </h2>
                <p className="mt-2 max-w-xl text-lg">Todo lo que necesitás saber para participar: requisitos, plazos y criterios del jurado.</p>
              </div>
            </div>
            <ButtonLink to="/reglamento" variant="tinta" size="lg" className="shrink-0">
              Conocé nuestro reglamento
            </ButtonLink>
          </div>
        </div>
      </section>

      <CtaFinal />
    </>
  )
}
