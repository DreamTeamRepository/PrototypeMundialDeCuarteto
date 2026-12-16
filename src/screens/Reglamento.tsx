import { ArrowRight, Download, FileWarning, List } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ButtonLink, Button } from '@/components/ui/button'
import { ConPendientes, Dato } from '@/components/ui/Pendiente'
import { EVENTO } from '@/data/evento'
import { REGLAMENTO, type Seccion } from '@/data/reglamento'
import { ANUNCIO } from '@/lib/modo'
import { cn } from '@/lib/utils'

/** Sección que se está leyendo, para marcarla en el índice. */
function useSeccionActiva() {
  const [activa, setActiva] = useState(REGLAMENTO[0].id)
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActiva(visible.target.id)
      },
      { rootMargin: '-90px 0px -65% 0px' },
    )
    REGLAMENTO.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
  return activa
}

function Indice({ activa, onElegir }: { activa: string; onElegir?: () => void }) {
  return (
    <ol className="space-y-0.5">
      {REGLAMENTO.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            onClick={onElegir}
            aria-current={activa === s.id ? 'location' : undefined}
            className={cn(
              'flex gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
              activa === s.id ? 'bg-tinta font-bold text-crema' : 'text-muted hover:bg-crema-2 hover:text-fg',
            )}
          >
            <span className={cn('w-5 shrink-0 tabular-nums', activa === s.id ? 'text-amarillo' : '')}>{s.numero}</span>
            {s.titulo}
          </a>
        </li>
      ))}
    </ol>
  )
}

function Accion({ s }: { s: Seccion }) {
  if (s.accion === 'categorias')
    return (
      <Link to="/categorias" className="mt-5 inline-flex items-center gap-1.5 font-bold underline decoration-rosa decoration-2 underline-offset-4 hover:text-rosa-texto">
        Ver las categorías en detalle <ArrowRight className="size-4" aria-hidden />
      </Link>
    )
  if (s.accion === 'inscripcion' && ANUNCIO)
    return (
      <p className="mt-6 inline-flex rounded-full bg-amarillo px-4 py-2 text-sm font-bold text-tinta">
        Inscripciones desde&nbsp;<Dato valor={EVENTO.aperturaConvocatoria} falta="fecha a definir" />
      </p>
    )
  if (s.accion === 'inscripcion')
    return (
      <ButtonLink to="/inscripcion" className="mt-6">
        Inscríbete aquí <ArrowRight className="size-4" aria-hidden />
      </ButtonLink>
    )
  if (s.accion === 'contacto')
    return (
      <a href="#contacto" className="mt-5 inline-flex items-center gap-1.5 font-bold underline decoration-rosa decoration-2 underline-offset-4 hover:text-rosa-texto">
        Ir al contacto <ArrowRight className="size-4" aria-hidden />
      </a>
    )
  return null
}

/** Página 3 · Reglamento: bases con índice que acompaña al leer y descarga en PDF. */
export function Reglamento() {
  const activa = useSeccionActiva()
  const [indiceAbierto, setIndiceAbierto] = useState(false)

  return (
    <>
      <header className="relative isolate overflow-hidden bg-tinta pt-40 pb-16 text-crema sm:pt-48 sm:pb-20 print:bg-white print:pt-0 print:pb-4 print:text-tinta">
        <img src="/fotos/luces.webp" alt="" className="no-print absolute inset-0 -z-20 size-full object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0e0a18_5%,rgb(14_10_24/0.5))] print:hidden" />
        <div className="frame flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="kicker text-amarillo print:text-rosa-texto">Bases del concurso</p>
            <h1 className="titulo mt-3 text-[clamp(3rem,8vw,5.6rem)]">Reglamento</h1>
            <p className="mt-4 max-w-xl text-lg text-crema/85 print:text-tinta">
              {EVENTO.nombre} · {EVENTO.fechaCorta} · {EVENTO.lugar}, {EVENTO.ciudad}.
            </p>
          </div>
          <Button size="lg" className="no-print shrink-0 self-start md:self-auto" onClick={() => window.print()}>
            <Download className="size-5" aria-hidden /> Descargar reglamento PDF
          </Button>
        </div>
      </header>

      <div className="frame py-12 sm:py-16">
        <div className="flex items-start gap-3 rounded-2xl border-2 border-dashed border-amarillo-hondo bg-amarillo/15 px-5 py-4 text-sm leading-relaxed">
          <FileWarning className="mt-0.5 size-5 shrink-0 text-amarillo-hondo" aria-hidden />
          <p>
            <strong>Borrador de ejemplo.</strong> El texto oficial de las bases está en desarrollo: esta página muestra cómo se va a ver, con el índice, los subtítulos y la
            descarga en PDF. Lo resaltado <span className="pendiente">[así]</span> es un dato a definir.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-16 print:block">
          <aside className="no-print lg:sticky lg:top-24 lg:self-start">
            <div className="lg:hidden">
              <button
                onClick={() => setIndiceAbierto((v) => !v)}
                aria-expanded={indiceAbierto}
                aria-controls="indice-movil"
                className="flex w-full items-center justify-between rounded-2xl border-2 border-tinta bg-surface px-4 py-3 font-bold"
              >
                <span className="flex items-center gap-2">
                  <List className="size-5" aria-hidden /> Índice
                </span>
                <span className="text-sm font-semibold text-muted">{REGLAMENTO.find((s) => s.id === activa)?.titulo}</span>
              </button>
              {indiceAbierto && (
                <nav id="indice-movil" aria-label="Índice del reglamento" className="mt-2 rounded-2xl bg-surface p-2 ring-1 ring-line">
                  <Indice activa={activa} onElegir={() => setIndiceAbierto(false)} />
                </nav>
              )}
            </div>
            <nav aria-label="Índice del reglamento" className="hidden lg:block">
              <p className="kicker mb-3 px-3 text-rosa-texto">Índice</p>
              <Indice activa={activa} />
            </nav>
          </aside>

          <article className="max-w-[68ch] print:max-w-none">
            {REGLAMENTO.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`} className="print-break scroll-mt-24 border-b border-line py-8 first:pt-0 last:border-0">
                <h2 id={`${s.id}-t`} className="titulo flex items-baseline gap-3 text-2xl sm:text-3xl">
                  <span className="text-rosa-texto tabular-nums">{s.numero}</span>
                  {s.titulo}
                </h2>
                {s.parrafos.map((p) => (
                  <p key={p} className="mt-4 text-lg leading-relaxed">
                    <ConPendientes texto={p} />
                  </p>
                ))}
                {s.lista && (
                  <ul className="mt-4 space-y-2">
                    {s.lista.map((l) => (
                      <li key={l} className="flex gap-3 text-lg leading-relaxed">
                        <span className="mt-3 size-2 shrink-0 rounded-full bg-rosa" aria-hidden />
                        <span>
                          <ConPendientes texto={l} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="no-print">
                  <Accion s={s} />
                </div>
              </section>
            ))}
          </article>
        </div>
      </div>
    </>
  )
}
