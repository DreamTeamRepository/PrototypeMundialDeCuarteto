import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CATEGORIAS } from '@/data/evento'
import type { ConfigJurado } from '@/data/types'
import { cambiarConfig } from '@/state/actions'
import { toast, useDemo } from '@/state/store'

function Numero({ label, ayuda, valor, min, max, paso, onChange, disabled }: { label: string; ayuda: string; valor: number; min: number; max: number; paso: number; onChange: (n: number) => void; disabled: boolean }) {
  return (
    <label className="block rounded-2xl bg-surface p-4 ring-1 ring-line">
      <span className="flex items-baseline justify-between gap-3 font-bold">
        {label} <span className="titulo text-2xl tabular-nums">{String(valor).replace('.', ',')}</span>
      </span>
      <input type="range" min={min} max={max} step={paso} value={valor} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="mt-3 w-full accent-[var(--color-rosa-fuerte)]" />
      <span className="mt-1 block text-xs text-muted">{ayuda}</span>
    </label>
  )
}

/** Pestaña de configuración del modelo de evaluación. */
export function TabConfig({ soloLectura }: { soloLectura: boolean }) {
  const config = useDemo((s) => s.config)
  const [c, setC] = useState<ConfigJurado>(config)
  const cambio = (Object.keys(c) as (keyof ConfigJurado)[]).some((k) => c[k] !== config[k])
  const guardar = () => {
    cambiarConfig(c)
    toast('Configuración guardada. El cambio queda en el registro de auditoría.')
  }
  return (
    <>
      <h1 className="titulo text-[clamp(2rem,4vw,2.8rem)]">Configuración</h1>
      <p className="mt-1 text-muted">El modelo de evaluación. Los valores finales los define la organización con el reglamento.</p>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <Numero label="Jurados por video" ayuda="Cuántos jurados distintos ven cada video." valor={c.juradosPorVideo} min={1} max={3} paso={1} disabled={soloLectura} onChange={(v) => setC({ ...c, juradosPorVideo: v })} />
        <Numero label="Umbral de discrepancia" ayuda="Si dos notas difieren más que esto (sobre 10), se suma un tercer jurado." valor={c.umbral} min={1} max={5} paso={0.5} disabled={soloLectura} onChange={(v) => setC({ ...c, umbral: v })} />
        <Numero label="Cupo por categoría" ayuda="Cuántas parejas quedan preseleccionadas en cada categoría." valor={c.cupo} min={3} max={20} paso={1} disabled={soloLectura} onChange={(v) => setC({ ...c, cupo: v })} />
      </div>
      <label className="mt-3 flex items-start gap-3 rounded-2xl bg-surface p-4 ring-1 ring-line">
        <input type="checkbox" checked={c.normalizar} disabled={soloLectura} onChange={(e) => setC({ ...c, normalizar: e.target.checked })} className="mt-1 size-4 accent-[var(--color-tinta)]" />
        <span>
          <span className="block font-bold">Normalizar por jurado</span>
          <span className="block text-sm text-muted">Compensa a los jurados que puntúan más duro o más blando, comparando cada nota con el promedio de ese jurado. Apagado por defecto.</span>
        </span>
      </label>
      {!soloLectura && (
        <Button className="mt-4" size="sm" onClick={guardar} disabled={!cambio}>
          Guardar cambios
        </Button>
      )}

      <h2 className="titulo mt-10 text-2xl">Criterios por categoría</h2>
      <p className="mt-1 text-sm text-muted">
        Salen del reglamento: de 1 a 10 cada uno, con el mismo peso. <span className="pendiente">[a confirmar en las bases]</span>
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {(['pista', 'escenario'] as const).map((k) => (
          <div key={k} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
            <p className="font-bold">{CATEGORIAS[k].nombre}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
              {CATEGORIAS[k].evalua.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </>
  )
}
