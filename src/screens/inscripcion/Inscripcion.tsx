import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PasoConfirmar } from '@/components/inscripcion/PasoConfirmar'
import { PasoDatos } from '@/components/inscripcion/PasoDatos'
import { PasoListo } from '@/components/inscripcion/PasoListo'
import { PasoTerminos } from '@/components/inscripcion/PasoTerminos'
import { PasoVideo } from '@/components/inscripcion/PasoVideo'
import { LogoChico } from '@/components/site/Logo'
import { Button } from '@/components/ui/button'
import type { CategoriaId, Inscripcion as TInscripcion } from '@/data/types'
import { cn } from '@/lib/utils'
import { abrirBorrador, confirmarInscripcion, erroresDatos, pasoCompleto } from '@/state/actions'
import { useDemo } from '@/state/store'

const PASOS = [
  { n: 1, titulo: 'Datos personales', bajada: 'De los dos integrantes. Todos los campos son obligatorios.', color: 'bg-white text-tinta' },
  { n: 2, titulo: 'Subir el video', bajada: 'La carga es obligatoria. Pueden seguir cuando termine de subir.', color: 'bg-white text-tinta' },
  { n: 3, titulo: 'Términos y condiciones', bajada: 'Lean las bases y marquen las tres casillas.', color: 'bg-rosa-fuerte text-white' },
  { n: 4, titulo: 'Confirmar inscripción', bajada: 'Revisen todo antes de confirmar.', color: 'bg-amarillo text-tinta' },
  { n: 5, titulo: 'Listo', bajada: '', color: 'bg-turquesa text-tinta' },
] as const

/** Plataforma de inscripción: recorrido en 5 pasos. No se puede terminar sin completar los pasos 1, 2 y 3. */
export function Inscripcion() {
  const [params] = useSearchParams()
  const pedida = params.get('categoria')
  const borrador = useDemo((s) => s.borrador)
  const [confirmada, setConfirmada] = useState<TInscripcion | null>(null)
  const [paso, setPaso] = useState(1)
  const [intentado, setIntentado] = useState<Record<number, boolean>>({})
  const [subiendo, setSubiendo] = useState(false)
  const tituloRef = useRef<HTMLHeadingElement>(null)

  const categoriaPedida: CategoriaId | null = pedida === 'pista' || pedida === 'escenario' ? pedida : null
  useEffect(() => {
    abrirBorrador(categoriaPedida)
  }, [categoriaPedida])
  // Si se reinicia la demo con la inscripción abierta, el borrador desaparece: se arranca uno nuevo.
  const sinBorrador = !borrador && !confirmada
  useEffect(() => {
    if (sinBorrador) abrirBorrador(null)
  }, [sinBorrador])

  const errores = useMemo(() => (borrador ? erroresDatos(borrador) : {}), [borrador])

  const ir = (p: number) => {
    setPaso(p)
    window.scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => tituloRef.current?.focus())
  }

  const siguiente = () => {
    if (!borrador) return
    if (paso <= 3 && !pasoCompleto[paso as 1 | 2 | 3](borrador)) {
      setIntentado((x) => ({ ...x, [paso]: true }))
      if (paso === 1) requestAnimationFrame(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus())
      return
    }
    ir(paso + 1)
  }

  const confirmar = () => {
    const insc = confirmarInscripcion()
    if (insc) {
      setConfirmada(insc)
      setIntentado({})
      ir(5)
    }
  }

  const actual = PASOS[paso - 1]
  const hecho = (n: number) => !!confirmada || (n <= 3 && !!borrador && pasoCompleto[n as 1 | 2 | 3](borrador))

  return (
    <div className="min-h-dvh bg-bg">
      <header className="bg-tinta text-crema">
        <div className="frame flex h-[68px] max-w-[900px] items-center justify-between gap-4">
          <Link to="/" aria-label="Volver al sitio del campeonato">
            <LogoChico className="text-[13px]" />
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-crema/85 hover:bg-white/10 hover:text-crema">
            <ArrowLeft className="size-4" aria-hidden /> Volver al sitio
          </Link>
        </div>
        <div className="frame max-w-[900px] pt-6 pb-8">
          <p className="kicker text-amarillo">Inscripción</p>
          <p className="titulo mt-2 text-[clamp(1.9rem,5vw,2.8rem)]">Mundial de Baile de Cuarteto</p>
          <nav aria-label="Pasos de la inscripción" className="mt-7">
            <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {PASOS.map((p) => {
                const esActual = p.n === paso
                const ok = hecho(p.n)
                const bloqueado = confirmada ? p.n !== 5 : p.n === 5
                return (
                  <li key={p.n}>
                    <button
                      type="button"
                      onClick={() => !bloqueado && ir(p.n)}
                      disabled={bloqueado}
                      aria-current={esActual ? 'step' : undefined}
                      className={cn(
                        'flex w-full flex-col items-start gap-2 rounded-xl p-2 text-left transition sm:rounded-2xl sm:p-3',
                        esActual ? p.color : 'bg-white/8 text-crema/80 hover:bg-white/12',
                        bloqueado && !esActual && 'opacity-50',
                      )}
                    >
                      <span className={cn('grid size-7 place-items-center rounded-full text-xs font-black', esActual ? 'bg-tinta text-crema' : ok ? 'bg-turquesa text-tinta' : 'bg-white/15')}>
                        {ok && !esActual ? <Check className="size-4" aria-hidden /> : p.n === 5 && bloqueado ? <Lock className="size-3.5" aria-hidden /> : p.n}
                      </span>
                      <span className="hidden text-xs leading-tight font-bold uppercase sm:block">{p.titulo}</span>
                      <span className="sr-only">
                        {`Paso ${p.n}: ${p.titulo}`}
                        {ok ? ' (completo)' : ''}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </header>

      <main className="frame max-w-[900px] py-10 pb-32 sm:py-12">
        <p className="text-sm font-bold tracking-[0.2em] text-rosa-texto uppercase">Paso {paso} de 5</p>
        <h1 ref={tituloRef} tabIndex={-1} className="titulo mt-2 text-[clamp(2rem,5vw,3rem)] outline-none">
          {actual.titulo}
        </h1>
        {actual.bajada && <p className="mt-2 text-lg text-muted">{actual.bajada}</p>}

        <div className="mt-8">
          {paso === 5 && confirmada ? (
            <PasoListo
              insc={confirmada}
              onOtra={() => {
                setConfirmada(null)
                ir(2)
              }}
            />
          ) : !borrador ? null : paso === 1 ? (
            <PasoDatos b={borrador} errores={intentado[1] ? errores : {}} />
          ) : paso === 2 ? (
            <PasoVideo b={borrador} error={intentado[2] ? 'Falta subir el video.' : undefined} onSubiendo={setSubiendo} />
          ) : paso === 3 ? (
            <PasoTerminos b={borrador} mostrarErrores={!!intentado[3]} />
          ) : (
            <PasoConfirmar b={borrador} ir={ir} onConfirmar={confirmar} />
          )}
        </div>

        {paso <= 3 && borrador && (
          <div className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-6">
            {paso > 1 ? (
              <Button variant="ghost" onClick={() => ir(paso - 1)}>
                <ArrowLeft className="size-4" aria-hidden /> Anterior
              </Button>
            ) : (
              <span />
            )}
            <Button variant="tinta" size="lg" onClick={siguiente} disabled={paso === 2 && subiendo}>
              {paso === 2 && subiendo ? 'Subiendo el video…' : 'Continuar'} <ArrowRight className="size-5" aria-hidden />
            </Button>
          </div>
        )}
        {intentado[paso] && paso === 1 && Object.keys(errores).length > 0 && (
          <p className="mt-3 text-right text-sm font-semibold text-danger" role="alert">
            Revisá {Object.keys(errores).length === 1 ? 'el campo marcado' : `los ${Object.keys(errores).length} campos marcados`}.
          </p>
        )}
        {intentado[paso] && paso === 3 && borrador && !pasoCompleto[3](borrador) && (
          <p className="mt-3 text-right text-sm font-semibold text-danger" role="alert">
            Marquen las tres casillas para seguir.
          </p>
        )}
      </main>
    </div>
  )
}
