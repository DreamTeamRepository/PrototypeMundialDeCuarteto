import { Shuffle, UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/overlay'
import { CATEGORIAS } from '@/data/evento'
import type { CategoriaId } from '@/data/types'
import { altaJurado, repartir } from '@/state/actions'
import { avanceJurado, formatNota, notaDe, resultados } from '@/state/selectors'
import { toast, useDemo } from '@/state/store'
import { CategoriaBadge, EvaluacionBadge } from './piezas'

function AltaJurado() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [cats, setCats] = useState<CategoriaId[]>(['pista'])
  const valido = nombre.trim().length > 2 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) && cats.length > 0
  const alta = () => {
    altaJurado(nombre.trim(), email.trim(), cats)
    toast(`${nombre.trim()} dado de alta. En el sitio real le llega una invitación por mail.`)
    setNombre('')
    setEmail('')
  }
  const toggle = (c: CategoriaId) => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c])
  return (
    <section aria-labelledby="alta-titulo" className="rounded-[24px] bg-surface p-5 ring-1 ring-line">
      <h2 id="alta-titulo" className="flex items-center gap-2 font-bold">
        <UserPlus className="size-4" aria-hidden /> Sumar un jurado
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Nombre y apellido
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="mt-1 h-11 w-full rounded-full border-2 border-line bg-bg px-4 text-sm font-normal focus:border-tinta focus:outline-none" />
        </label>
        <label className="block text-sm font-semibold">
          Mail (le llega la invitación)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-11 w-full rounded-full border-2 border-line bg-bg px-4 text-sm font-normal focus:border-tinta focus:outline-none" />
        </label>
      </div>
      <fieldset className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <legend className="sr-only">Categorías que evalúa</legend>
        <span className="font-semibold">Evalúa:</span>
        {(['pista', 'escenario'] as const).map((c) => (
          <label key={c} className="inline-flex items-center gap-2">
            <input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(c)} className="size-4 accent-[var(--color-tinta)]" /> {CATEGORIAS[c].nombre}
          </label>
        ))}
        <Button size="sm" className="ml-auto" onClick={alta} disabled={!valido}>
          Dar de alta
        </Button>
      </fieldset>
    </section>
  )
}

/** Pestaña del jurado: quiénes son, cómo van, reparto y discrepancias. */
export function TabJurado({ ahora, soloLectura }: { ahora: number; soloLectura: boolean }) {
  const jurados = useDemo((s) => s.jurados)
  const asignaciones = useDemo((s) => s.asignaciones)
  const evaluaciones = useDemo((s) => s.evaluaciones)
  const config = useDemo((s) => s.config)
  const lista = useDemo((s) => s.inscripciones)
  const sesion = useDemo((s) => s.sesion)
  const res = useMemo(() => resultados(lista, { asignaciones, evaluaciones, config }, ahora), [lista, asignaciones, evaluaciones, config, ahora])
  const discrepancias = lista.filter((i) => res.get(i.id)?.estado === 'discrepancia')
  const faltanJurados = lista.filter((i) => {
    const e = res.get(i.id)?.estado
    if (e === 'procesando' || e === 'sin-asignar') return false
    const activas = asignaciones.filter((a) => a.inscripcionId === i.id && a.estado !== 'excusada' && !a.tercero).length
    return activas < config.juradosPorVideo
  })
  const sinAsignar = lista.filter((i) => res.get(i.id)?.estado === 'sin-asignar').length
  const promedio = (id: string) => {
    const notas = asignaciones.filter((a) => a.juradoId === id).flatMap((a) => evaluaciones.filter((e) => e.asignacionId === a.id)).map(notaDe)
    return notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null
  }
  const nombre = (id: string) => jurados.find((j) => j.id === id)?.nombre ?? id

  const reparto = () => {
    const n = repartir(sesion ? `${sesion.nombre} (organización)` : 'Sistema')
    toast(n ? `Se hicieron ${n} asignaciones nuevas.` : 'No hay videos para repartir: todos tienen sus jurados.', n ? 'ok' : 'info')
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo text-[clamp(2rem,4vw,2.8rem)]">Jurado</h1>
          <p className="mt-1 text-muted">
            Cada video lo evalúan {config.juradosPorVideo} jurados de su categoría; si difieren en más de {formatNota(config.umbral)} puntos, se suma un tercero.
          </p>
        </div>
        {!soloLectura && (
          <Button size="sm" variant="tinta" onClick={reparto}>
            <Shuffle className="size-4" aria-hidden /> Repartir videos {sinAsignar > 0 && `(${sinAsignar} sin asignar)`}
          </Button>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-[24px] bg-surface ring-1 ring-line">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Avance de cada jurado</caption>
          <thead className="bg-crema-2/60 text-xs tracking-[0.1em] text-muted uppercase">
            <tr>
              <th scope="col" className="px-5 py-3 font-bold">Jurado</th>
              <th scope="col" className="hidden px-5 py-3 font-bold sm:table-cell">Categorías</th>
              <th scope="col" className="px-5 py-3 font-bold">Avance</th>
              <th scope="col" className="hidden px-5 py-3 font-bold md:table-cell">Promedio</th>
              <th scope="col" className="hidden px-5 py-3 font-bold md:table-cell">Excusas</th>
            </tr>
          </thead>
          <tbody>
            {jurados.map((j) => {
              const av = avanceJurado(j, asignaciones)
              const pct = av.asignadas ? Math.round((av.evaluadas / av.asignadas) * 100) : 0
              return (
                <tr key={j.id} className="border-t border-line">
                  <td className="px-5 py-3.5">
                    <span className="block font-bold">{j.nombre}</span>
                    <span className="block text-xs text-muted">{j.email}</span>
                  </td>
                  <td className="hidden px-5 py-3.5 sm:table-cell">
                    <span className="flex flex-wrap gap-1">
                      {j.categorias.map((c) => (
                        <CategoriaBadge key={c} c={c} />
                      ))}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="block text-xs font-semibold tabular-nums">
                      {av.evaluadas} de {av.asignadas} · {av.pendientes} pendientes
                    </span>
                    <span className="mt-1.5 block h-2 w-36 overflow-hidden rounded-full bg-crema-2">
                      <span className="block h-full rounded-full bg-tinta" style={{ width: `${pct}%` }} />
                    </span>
                  </td>
                  <td className="hidden px-5 py-3.5 tabular-nums md:table-cell">{formatNota(promedio(j.id))}</td>
                  <td className="hidden px-5 py-3.5 tabular-nums md:table-cell">{av.excusas}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">El promedio de cada jurado sirve para ver si alguno puntúa más duro o más blando (ver "Normalización" en Configuración).</p>

      <section aria-labelledby="disc-titulo" className="mt-8">
        <h2 id="disc-titulo" className="titulo text-2xl">Discrepancias</h2>
        {discrepancias.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No hay discrepancias abiertas.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {discrepancias.map((i) => {
              const r = res.get(i.id)!
              const tercero = asignaciones.find((a) => a.inscripcionId === i.id && a.tercero && a.estado === 'pendiente')
              return (
                <li key={i.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
                  <span className="font-bold">{i.codigo}</span>
                  <CategoriaBadge c={i.categoria} />
                  <EvaluacionBadge e="discrepancia" />
                  <span className="text-sm text-muted">{r.notas.map((n) => `${nombre(n.juradoId)}: ${formatNota(n.nota)}`).join(' · ')}</span>
                  {tercero && <Badge className="ml-auto bg-crema-2 text-fg">Tercer jurado: {nombre(tercero.juradoId)}</Badge>}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {faltanJurados.length > 0 && (
        <section aria-labelledby="faltan-titulo" className="mt-8 rounded-2xl bg-danger-soft p-4 text-danger">
          <h2 id="faltan-titulo" className="font-bold">Faltan jurados en {faltanJurados.length} {faltanJurados.length === 1 ? 'video' : 'videos'}</h2>
          <p className="mt-1 text-sm">
            {faltanJurados.map((i) => i.codigo).join(', ')}: no queda ningún jurado libre de su categoría (por excusas). Sumá un jurado y repartí.
          </p>
        </section>
      )}

      {!soloLectura && (
        <div className="mt-8">
          <AltaJurado />
        </div>
      )}
    </>
  )
}
