import { Award, FileDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CATEGORIAS } from '@/data/evento'
import type { CategoriaId } from '@/data/types'
import { cn } from '@/lib/utils'
import { confirmarFinalistas } from '@/state/actions'
import { actaCsv, formatNota, nombreDePareja, ranking } from '@/state/selectors'
import { toast, useDemo } from '@/state/store'
import { EstadoBadge, EvaluacionBadge } from './piezas'

async function sha256(texto: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Pestaña del ranking: orden por nota, corte de preseleccionadas, confirmación de finalistas y acta. */
export function TabRanking({ ahora, soloLectura }: { ahora: number; soloLectura: boolean }) {
  const lista = useDemo((s) => s.inscripciones)
  const asignaciones = useDemo((s) => s.asignaciones)
  const evaluaciones = useDemo((s) => s.evaluaciones)
  const config = useDemo((s) => s.config)
  const jurados = useDemo((s) => s.jurados)
  const [cat, setCat] = useState<CategoriaId>('pista')
  const filas = useMemo(() => ranking(lista, cat, { asignaciones, evaluaciones, config }, ahora), [lista, cat, asignaciones, evaluaciones, config, ahora])
  const corte = filas.filter((f) => f.puesto !== null && f.puesto <= config.cupo).map((f) => f.insc.id)
  const [elegidas, setElegidas] = useState<Record<CategoriaId, string[] | null>>({ pista: null, escenario: null })
  const seleccion = elegidas[cat] ?? corte
  const [motivo, setMotivo] = useState('')
  const seAparta = seleccion.length !== corte.length || seleccion.some((id) => !corte.includes(id))
  const enEvaluacion = filas.filter((f) => f.puesto === null).length
  const [huella, setHuella] = useState<string | null>(null)

  const toggle = (id: string) => setElegidas({ ...elegidas, [cat]: seleccion.includes(id) ? seleccion.filter((x) => x !== id) : [...seleccion, id] })
  const confirmar = () => {
    confirmarFinalistas(cat, seleccion, seAparta ? motivo.trim() : '')
    toast(`${seleccion.length} finalistas confirmadas en ${CATEGORIAS[cat].nombre.toLowerCase()}. En el sitio real les llega el mail.`)
    setMotivo('')
    setElegidas({ ...elegidas, [cat]: null })
  }
  const exportar = async () => {
    const csv = actaCsv(filas, jurados, cat)
    const hash = await sha256(csv)
    setHuella(hash)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `acta-preseleccion-${cat}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
    toast('Acta exportada. Su huella (SHA-256) queda abajo para el acta firmada.')
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo text-[clamp(2rem,4vw,2.8rem)]">Ranking</h1>
          <p className="mt-1 text-muted">
            Nota = promedio de los jurados{config.normalizar ? ', normalizada por jurado' : ''}. Cupo: {config.cupo} por categoría. {enEvaluacion > 0 && `${enEvaluacion} todavía en evaluación.`}
          </p>
        </div>
        <div className="inline-flex rounded-full bg-surface p-1 ring-1 ring-line" role="group" aria-label="Categoría">
          {(['pista', 'escenario'] as const).map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={cn('h-9 rounded-full px-4 text-sm font-semibold transition', cat === c ? 'bg-tinta text-crema' : 'text-muted hover:text-fg')}>
              {CATEGORIAS[c].nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[24px] bg-surface ring-1 ring-line">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Ranking de {CATEGORIAS[cat].nombre}</caption>
          <thead className="bg-crema-2/60 text-xs tracking-[0.1em] text-muted uppercase">
            <tr>
              <th scope="col" className="w-12 px-4 py-3 font-bold">
                <span className="sr-only">Finalista</span>
              </th>
              <th scope="col" className="px-4 py-3 font-bold">#</th>
              <th scope="col" className="px-4 py-3 font-bold">Pareja</th>
              <th scope="col" className="hidden px-4 py-3 font-bold sm:table-cell">Evaluación</th>
              <th scope="col" className="px-4 py-3 text-right font-bold">Nota</th>
              <th scope="col" className="hidden px-4 py-3 font-bold md:table-cell">Estado</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f, n) => {
              const enCupo = f.puesto !== null && f.puesto <= config.cupo
              const ultimaDelCupo = f.puesto === config.cupo
              return (
                <tr key={f.insc.id} className={cn('border-t border-line', enCupo && 'bg-amarillo/10', ultimaDelCupo && 'border-b-[3px] border-b-rosa', f.puesto === null && n > 0 && filas[n - 1].puesto !== null && 'border-t-[3px] border-t-line')}>
                  <td className="px-4 py-3">
                    {f.puesto !== null && (
                      <input
                        type="checkbox"
                        checked={seleccion.includes(f.insc.id)}
                        onChange={() => toggle(f.insc.id)}
                        disabled={soloLectura}
                        aria-label={`Finalista: ${f.insc.codigo}`}
                        className="size-4 accent-[var(--color-tinta)]"
                      />
                    )}
                  </td>
                  <td className="px-4 py-3 font-bold tabular-nums">{f.puesto ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className="block font-bold">
                      {f.insc.codigo} · {f.insc.nombrePareja || nombreDePareja(f.insc)}
                    </span>
                    <span className="block text-xs text-muted">
                      {f.insc.integrantes[0].ciudad}, {f.insc.integrantes[0].provincia}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <EvaluacionBadge e={f.r.estado} detalle={f.r.estado === 'en-curso' ? `${f.r.evaluadas}/${f.r.requeridas}` : undefined} />
                  </td>
                  <td className="titulo px-4 py-3 text-right text-xl tabular-nums">{formatNota(f.r.nota)}</td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <EstadoBadge e={f.insc.estado} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">La línea rosa marca el cupo. Las inscripciones que siguen en evaluación quedan abajo, sin puesto.</p>

      <div className="mt-6 flex flex-col gap-4 rounded-[24px] bg-surface p-5 ring-1 ring-line lg:flex-row lg:items-end lg:justify-between">
        {!soloLectura ? (
          <div className="flex-1">
            <p className="font-bold">
              {seleccion.length} finalistas elegidas en {CATEGORIAS[cat].nombre.toLowerCase()}
            </p>
            {seAparta ? (
              <label className="mt-2 block text-sm">
                <span className="font-semibold text-danger">Te apartás del ranking: escribí el motivo (queda en el registro).</span>
                <input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Por ejemplo: empate en el puesto 8, se desempata por el criterio de conexión" className="mt-1.5 h-11 w-full rounded-full border-2 border-line bg-bg px-4 text-sm focus:border-tinta focus:outline-none" />
              </label>
            ) : (
              <p className="mt-1 text-sm text-muted">Coincide con el ranking: los {config.cupo} primeros.</p>
            )}
          </div>
        ) : (
          <p className="flex-1 text-sm text-muted">Modo auditoría: ves el ranking, no lo podés cambiar.</p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => void exportar()}>
            <FileDown className="size-4" aria-hidden /> Exportar acta
          </Button>
          {!soloLectura && (
            <Button size="sm" variant="tinta" onClick={confirmar} disabled={seleccion.length === 0 || (seAparta && !motivo.trim())}>
              <Award className="size-4" aria-hidden /> Confirmar finalistas
            </Button>
          )}
        </div>
      </div>
      {huella && (
        <p className="mt-3 rounded-2xl bg-crema-2 px-4 py-3 font-mono text-xs break-all">
          <span className="font-sans font-bold">Huella SHA-256 del acta:</span> {huella}
        </p>
      )}
    </>
  )
}
