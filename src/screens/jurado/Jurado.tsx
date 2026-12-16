import { Check, ChevronRight, Hand, Save } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BarraPanel, CategoriaBadge, VideoInscripcion } from '@/components/panel/piezas'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/overlay'
import { CATEGORIAS } from '@/data/evento'
import type { Asignacion, Evaluacion, Inscripcion } from '@/data/types'
import { fechaConHora } from '@/lib/fechas'
import { cn, formatDuracion } from '@/lib/utils'
import { excusarse, puntuar } from '@/state/actions'
import { formatNota, notaDe } from '@/state/selectors'
import { toast, useDemo } from '@/state/store'

type Item = { a: Asignacion; insc: Inscripcion; ev: Evaluacion | undefined }

function Escala({ valor, onChange, label }: { valor: number; onChange: (n: number) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-10 gap-1">
      {Array.from({ length: 10 }, (_, n) => n + 1).map((n) => (
        <button
          key={n}
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n}`}
          onClick={() => onChange(n)}
          className={cn('h-10 rounded-xl text-sm font-bold tabular-nums ring-1 ring-line transition', valor === n ? 'bg-tinta text-amarillo ring-tinta' : valor > 0 && n <= valor ? 'bg-amarillo/40' : 'bg-surface hover:bg-crema-2')}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

function Evaluar({ item, onListo }: { item: Item; onListo: () => void }) {
  const criterios = CATEGORIAS[item.insc.categoria].evalua
  const [puntajes, setPuntajes] = useState<number[]>(item.ev?.puntajes ?? criterios.map(() => 0))
  const [comentario, setComentario] = useState(item.ev?.comentario ?? '')
  const [excusa, setExcusa] = useState<string | null>(null)
  const completo = puntajes.every((p) => p > 0)
  const guardar = () => {
    puntuar(item.a.id, puntajes, comentario.trim())
    toast(item.ev ? `Corregiste el puntaje de ${item.insc.codigo}. Queda en el registro.` : `Puntaje de ${item.insc.codigo} guardado.`)
    onListo()
  }
  const confirmarExcusa = () => {
    if (!excusa?.trim()) return
    const hubo = excusarse(item.a.id, excusa.trim())
    toast(hubo ? `Te excusaste de ${item.insc.codigo}: el video pasa a otro jurado.` : `Te excusaste de ${item.insc.codigo}. No queda otro jurado libre: la organización tiene que sumar uno.`, 'info')
    onListo()
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="titulo text-2xl">{item.insc.codigo}</h2>
        <CategoriaBadge c={item.insc.categoria} />
        {item.a.tercero && <Badge className="bg-danger-soft text-danger">Tercer jurado por discrepancia</Badge>}
      </div>
      <VideoInscripcion insc={item.insc} etiqueta={`Video de ${item.insc.codigo}`} />
      <p className="text-sm text-muted">
        {formatDuracion(item.insc.video.segundos)} min · Evaluás sin ver los datos de la pareja ni los puntajes de los otros jurados.
      </p>

      <fieldset className="space-y-5">
        <legend className="text-xs font-bold tracking-[0.18em] text-muted uppercase">Criterios de {CATEGORIAS[item.insc.categoria].nombre.toLowerCase()} · de 1 a 10</legend>
        {criterios.map((c, n) => (
          <div key={c}>
            <p className="mb-2 flex items-baseline justify-between gap-3 font-bold">
              {c} <span className="titulo text-xl tabular-nums">{puntajes[n] || '—'}</span>
            </p>
            <Escala label={c} valor={puntajes[n]} onChange={(v) => setPuntajes(puntajes.map((p, k) => (k === n ? v : p)))} />
          </div>
        ))}
      </fieldset>
      <label className="block">
        <span className="text-sm font-bold">Comentario (opcional, interno)</span>
        <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} rows={3} className="mt-1.5 w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-sm focus:border-tinta focus:outline-none" placeholder="Lo ven la organización y la auditoría, no la pareja." />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={guardar} disabled={!completo}>
          <Save className="size-4" aria-hidden /> {item.ev ? 'Guardar corrección' : 'Guardar puntaje'}
          {completo && <span className="tabular-nums">· {formatNota(notaDe({ puntajes }))}</span>}
        </Button>
        {!item.ev && excusa === null && (
          <Button variant="ghost" size="sm" onClick={() => setExcusa('')}>
            <Hand className="size-4" aria-hidden /> Me excuso
          </Button>
        )}
      </div>
      {excusa !== null && (
        <div className="rounded-2xl bg-crema-2 p-4">
          <label className="block text-sm font-bold" htmlFor="motivo-excusa">
            ¿Por qué te excusás? (por ejemplo, conocés a la pareja)
          </label>
          <input id="motivo-excusa" value={excusa} onChange={(e) => setExcusa(e.target.value)} className="mt-2 h-11 w-full rounded-full border-2 border-line bg-surface px-4 text-sm focus:border-tinta focus:outline-none" />
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="tinta" onClick={confirmarExcusa} disabled={!excusa.trim()}>
              Confirmar excusa
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setExcusa(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Vista del jurado: su lote de videos, el avance y el puntaje por criterio. */
export function Jurado() {
  const sesion = useDemo((s) => s.sesion)
  const asignaciones = useDemo((s) => s.asignaciones)
  const inscripciones = useDemo((s) => s.inscripciones)
  const evaluaciones = useDemo((s) => s.evaluaciones)
  const items = useMemo<Item[]>(
    () =>
      asignaciones
        .filter((a) => a.juradoId === sesion?.juradoId && a.estado !== 'excusada')
        .flatMap((a) => {
          const insc = inscripciones.find((i) => i.id === a.inscripcionId)
          return insc ? [{ a, insc, ev: evaluaciones.find((e) => e.asignacionId === a.id) }] : []
        })
        .sort((x, y) => Number(!!x.ev) - Number(!!y.ev) || Number(!!y.a.tercero) - Number(!!x.a.tercero) || x.insc.creada.localeCompare(y.insc.creada)),
    [asignaciones, inscripciones, evaluaciones, sesion],
  )
  const [elegida, setElegida] = useState<string | null>(null)
  const actual = items.find((i) => i.a.id === elegida) ?? items.find((i) => !i.ev) ?? null
  const hechas = items.filter((i) => i.ev).length
  const pct = items.length ? Math.round((hechas / items.length) * 100) : 0
  const siguiente = () => setElegida(items.find((i) => !i.ev && i.a.id !== actual?.a.id)?.a.id ?? null)

  return (
    <div className="min-h-dvh bg-bg">
      <BarraPanel titulo="Jurado" />
      <main className="mx-auto max-w-[1280px] px-5 py-8 pb-28 sm:px-8">
        <h1 className="titulo text-[clamp(2rem,4vw,2.8rem)]">Hola, {sesion?.nombre.split(' ')[0]}</h1>
        <div className="mt-4 max-w-xl">
          <p className="flex justify-between text-sm font-semibold">
            <span>
              Tu lote: {hechas} de {items.length} evaluados
            </span>
            <span className="tabular-nums">{pct} %</span>
          </p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-crema-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de tu lote">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#ff872d,#ff2d7a,#7a3cf5)] transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted">Fecha límite de la ronda: <span className="pendiente">[a definir]</span>. Los videos nuevos se suman solos a tu lote.</p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
          <ul className="space-y-2" aria-label="Tu lote">
            {items.map(({ a, insc, ev }) => (
              <li key={a.id}>
                <button
                  onClick={() => setElegida(a.id)}
                  aria-current={actual?.a.id === a.id || undefined}
                  className={cn('flex w-full items-center gap-3 rounded-2xl bg-surface px-4 py-3 text-left ring-1 ring-line transition hover:ring-tinta', actual?.a.id === a.id && 'ring-2 ring-tinta')}
                >
                  <span className={cn('grid size-8 shrink-0 place-items-center rounded-full', ev ? 'bg-ok-soft text-ok' : 'bg-crema-2 text-muted')}>{ev ? <Check className="size-4" aria-hidden /> : <ChevronRight className="size-4" aria-hidden />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-bold">
                      {insc.codigo} <CategoriaBadge c={insc.categoria} />
                    </span>
                    <span className="block text-xs text-muted">
                      {ev ? `Tu nota: ${formatNota(notaDe(ev))} · ${fechaConHora(ev.fecha)}` : a.tercero ? 'Tercer jurado: pendiente' : 'Pendiente'}
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {items.length === 0 && <li className="rounded-2xl bg-surface px-4 py-8 text-center text-sm text-muted ring-1 ring-line">Todavía no tenés videos asignados.</li>}
          </ul>
          <section aria-label="Evaluación" className="rounded-[24px] bg-surface p-5 ring-1 ring-line sm:p-7">
            {actual ? <Evaluar key={actual.a.id} item={actual} onListo={siguiente} /> : <p className="py-16 text-center text-muted">¡Terminaste tu lote! Cuando lleguen videos nuevos, aparecen acá.</p>}
          </section>
        </div>
      </main>
    </div>
  )
}
