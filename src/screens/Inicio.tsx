import { motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { Cinta, CtaFinal, TituloSeccion } from '@/components/site/bloques'
import { HeroCarousel } from '@/components/site/HeroCarousel'
import { Dato } from '@/components/ui/Pendiente'
import { CATEGORIAS, EVENTO, mapaEmbed, mapaUrl, PASOS_PARTICIPAR } from '@/data/evento'
import { aparece, conDemora } from '@/lib/motion'
import { cn } from '@/lib/utils'


function TarjetaCategoria({ id }: { id: 'pista' | 'escenario' }) {
  const c = CATEGORIAS[id]
  return (
    <Link
      to={`/categorias#${id}`}
      className={cn(
        'group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[28px] p-7 text-white shadow-[0_20px_50px_-24px_rgb(0_0_0/0.8)] transition-transform duration-300 ease-out hover:-translate-y-1.5 sm:p-8',
        id === 'pista' ? 'bg-[linear-gradient(135deg,#e0186a,#b51a8a)]' : 'bg-[linear-gradient(135deg,#7a3cf5,#5b2bd6)]',
      )}
    >
      <span aria-hidden className="titulo absolute top-5 right-7 text-[120px] text-white/15 transition-transform duration-500 group-hover:scale-110">
        {c.numero}
      </span>
      <p className="kicker text-amarillo">Categoría {c.numero}</p>
      <h3 className="titulo mt-2 text-[clamp(2rem,4vw,2.6rem)]">{c.nombre}</h3>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/95">{c.corta}</p>
      <span className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-white/15 px-4 py-2 text-sm font-bold ring-1 ring-white/30 transition group-hover:bg-amarillo group-hover:text-tinta">
        Conocer más <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  )
}

/** Página 1 · Inicio. Bloques en el orden de la guía. */
export function Inicio() {
  return (
    <>
      <HeroCarousel />
      <Cinta />

      <section aria-labelledby="categorias-titulo" className="on-dark bg-noche py-20 text-crema sm:py-28">
        <div className="frame">
          <motion.div {...aparece}>
            <TituloSeccion kicker="Categorías" id="categorias-titulo" claro>
              Dos formas de <span className="serif-acento text-amarillo">competir</span>
            </TituloSeccion>
          </motion.div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <motion.div {...aparece}>
              <TarjetaCategoria id="pista" />
            </motion.div>
            <motion.div {...conDemora(0.08)}>
              <TarjetaCategoria id="escenario" />
            </motion.div>
          </div>
          <p className="mt-6 text-sm text-crema/75">
            Rangos de edad: <Dato valor={EVENTO.rangosEdad} falta="a definir según las bases" />
          </p>
        </div>
      </section>

      <CtaFinal />

      <section aria-labelledby="campeonato-titulo" className="py-20 sm:py-28">
        <div className="frame grid items-center gap-12 md:grid-cols-[1.05fr_1fr]">
          <motion.div {...aparece}>
            <TituloSeccion kicker="El campeonato" id="campeonato-titulo">
              Nació en Córdoba. Hoy lo baila <span className="text-rosa">todo el país</span>.
            </TituloSeccion>
            <p className="mt-7 text-lg leading-relaxed">
              El cuarteto es el género que reúne a toda la Argentina: suena en las fiestas, en los casamientos y en cada festejo. Ahora tiene su campeonato mundial.
            </p>
            <p className="mt-4 text-lg leading-relaxed">
              Cada pareja se postula con un video. Un jurado especializado elige a los finalistas y la gran final se baila en vivo, en San Francisco, con un show de cuarteto.
            </p>
            <p className="mt-7 inline-flex items-center gap-2.5 rounded-full border-2 border-tinta px-4 py-2 text-sm font-bold">
              <span className="size-2.5 shrink-0 rounded-full bg-rosa" aria-hidden />
              Cuarteto, Patrimonio Cultural Inmaterial de la Humanidad · UNESCO
            </p>
          </motion.div>
          <motion.div {...conDemora(0.1)} className="relative">
            <div aria-hidden className="absolute -inset-3 -z-10 rotate-2 rounded-[36px] bg-[linear-gradient(135deg,#ffd23f,#ff2d7a_55%,#7a3cf5)]" />
            <img src="/fotos/pareja.webp" alt="Pareja abrazada bailando en un salón" loading="lazy" className="aspect-[11/12] w-full rounded-[28px] object-cover" />
          </motion.div>
        </div>
      </section>

      <section aria-labelledby="pasos-titulo" className="on-dark relative bg-tinta py-20 text-crema sm:py-28">
        <div aria-hidden className="absolute inset-x-0 top-0 h-2 bg-[linear-gradient(90deg,#ff872d,#ff2d7a,#7a3cf5)]" />
        <div className="frame">
          <motion.div {...aparece}>
            <TituloSeccion kicker="Cómo participar" id="pasos-titulo" claro>
              Del video a la <span className="text-rosa">gran final</span>
            </TituloSeccion>
          </motion.div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS_PARTICIPAR.map((p, n) => (
              <motion.li key={p.n} {...conDemora(n * 0.07)} className="border-t-[3px] border-rosa pt-5">
                <p className="titulo text-5xl text-amarillo" aria-hidden>
                  {p.n}
                </p>
                <h3 className="titulo mt-4 text-xl">{p.titulo}</h3>
                <p className="mt-2 leading-relaxed text-crema/80">{p.texto}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="fecha-titulo" className="py-20 sm:py-28">
        <div className="frame">
          <p id="fecha-titulo" className="kicker text-rosa-texto">
            Fecha y lugar
          </p>
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_1fr_1fr]">
            <motion.div {...aparece} className="rounded-[28px] bg-tinta p-8 text-crema">
              <p className="kicker text-rosa">Fecha</p>
              <p className="titulo mt-4 text-[clamp(2.4rem,4.5vw,3.4rem)]">
                {EVENTO.fechaDias} <span className="text-amarillo">{EVENTO.fechaMes}</span>
              </p>
              <p className="mt-4 text-sm font-semibold tracking-[0.3em] text-amarillo">2027</p>
            </motion.div>
            <motion.div {...conDemora(0.06)} className="rounded-[28px] bg-rosa-fuerte p-8 text-white">
              <p className="kicker text-white">Lugar</p>
              <p className="titulo mt-4 text-[clamp(2.2rem,4vw,3rem)]">{EVENTO.lugar}</p>
              <p className="mt-3 text-lg">{EVENTO.ciudad}</p>
            </motion.div>
            <motion.div {...conDemora(0.12)} className="flex flex-col rounded-[28px] border-2 border-tinta bg-surface p-6">
              <p className="kicker text-rosa-texto">Cómo llegar</p>
              <div className="relative mt-4 overflow-hidden rounded-2xl bg-crema-2">
                <iframe title={`Mapa: ${EVENTO.lugar}, ${EVENTO.direccion}`} src={mapaEmbed} loading="lazy" className="h-44 w-full border-0" />
              </div>
              <p className="mt-4 flex items-start gap-2 text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-rosa-texto" aria-hidden />
                <span>
                  {EVENTO.direccion}, {EVENTO.ciudad}
                </span>
              </p>
              <a href={mapaUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 self-start text-sm font-bold underline decoration-rosa decoration-2 underline-offset-4 hover:text-rosa-texto">
                Abrir la ubicación <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}
