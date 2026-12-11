import { CheckCircle2, Circle, Lock, Pencil } from 'lucide-react'
import type { ReactNode } from 'react'
import { CATEGORIAS } from '@/data/evento'
import type { Borrador } from '@/data/types'
import { fechaLarga } from '@/lib/fechas'
import { cn, formatDuracion, formatMB } from '@/lib/utils'
import { esMenor, pasoCompleto } from '@/state/actions'
import { inscripcionRepetida, nombreDePareja } from '@/state/selectors'
import { useDemo } from '@/state/store'
import { Button } from '@/components/ui/button'

function Bloque({ n, titulo, ok, onEditar, children }: { n: number; titulo: string; ok: boolean; onEditar: () => void; children: ReactNode }) {
  return (
    <section aria-labelledby={`resumen-${n}`} className={cn('rounded-[24px] border-2 bg-surface p-5 sm:p-6', ok ? 'border-line' : 'border-danger')}>
      <div className="flex items-center justify-between gap-3">
        <h3 id={`resumen-${n}`} className="flex items-center gap-2 font-bold">
          {ok ? <CheckCircle2 className="size-5 text-ok" aria-hidden /> : <Circle className="size-5 text-danger" aria-hidden />}
          Paso {n} · {titulo}
          <span className="sr-only">{ok ? '(completo)' : '(falta completar)'}</span>
        </h3>
        <button type="button" onClick={onEditar} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold hover:bg-crema-2">
          <Pencil className="size-3.5" aria-hidden /> {ok ? 'Editar' : 'Completar'}
        </button>
      </div>
      <div className="mt-3 text-[15px] leading-relaxed">{children}</div>
    </section>
  )
}

/** Paso 4 · Confirmar inscripción. El botón queda bloqueado hasta completar los pasos 1, 2 y 3. */
export function PasoConfirmar({ b, ir, onConfirmar }: { b: Borrador; ir: (p: number) => void; onConfirmar: () => void }) {
  const ok = { 1: pasoCompleto[1](b), 2: pasoCompleto[2](b), 3: pasoCompleto[3](b) }
  const faltan = ([1, 2, 3] as const).filter((p) => !ok[p])
  const repetida = useDemo((s) => (ok[1] ? inscripcionRepetida(s.inscripciones, b) : null))
  const listo = faltan.length === 0 && !repetida
  const [a, c] = b.integrantes

  return (
    <div className="space-y-4">
      <Bloque n={1} titulo="Datos personales" ok={ok[1]} onEditar={() => ir(1)}>
        {b.categoria && (
          <p>
            <span className="font-bold">{CATEGORIAS[b.categoria].nombre}</span>
            {b.nombrePareja && ` · “${b.nombrePareja}”`}
          </p>
        )}
        {a.nombre || c.nombre ? (
          <ul className="mt-1 space-y-0.5 text-muted">
            {b.integrantes.map((i, n) => (
              <li key={n}>
                {i.nombre} {i.apellido}
                {i.dni && ` · DNI ${i.dni}`}
                {i.nacimiento && ` · ${fechaLarga(i.nacimiento)}`}
                {i.ciudad && ` · ${i.ciudad}${i.provincia ? `, ${i.provincia}` : ''}`}
                {esMenor(i) && <span className="ml-1 font-semibold text-fg"> · menor, con autorización de {b.responsables[n]?.nombre || '…'}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">Todavía no cargaron los datos de los integrantes.</p>
        )}
      </Bloque>
      <Bloque n={2} titulo="Video" ok={ok[2]} onEditar={() => ir(2)}>
        {b.video ? (
          <p className="text-muted">
            {b.video.nombre} · {formatMB(b.video.bytes)}
            {b.video.segundos > 0 && ` · ${formatDuracion(b.video.segundos)}`}
          </p>
        ) : (
          <p className="text-muted">Falta subir el video.</p>
        )}
      </Bloque>
      <Bloque n={3} titulo="Términos y condiciones" ok={ok[3]} onEditar={() => ir(3)}>
        <p className="text-muted">{ok[3] ? 'Aceptaron el reglamento, el uso de imagen y el tratamiento de datos.' : 'Faltan aceptar las bases y condiciones.'}</p>
      </Bloque>

      <div className="rounded-[24px] bg-tinta p-6 text-crema sm:p-8">
        {repetida ? (
          <p id="confirmar-bloqueado" className="flex items-start gap-2 text-lg">
            <Lock className="mt-1 size-5 shrink-0 text-amarillo" aria-hidden />
            Esta pareja ya está inscripta en {CATEGORIAS[repetida.categoria].nombre} (código {repetida.codigo}). Si quieren competir en la otra categoría, cámbienla en el paso 1.
          </p>
        ) : listo ? (
          <p className="text-lg">
            Todo listo. Al confirmar, {nombreDePareja(b)} quedan inscriptos en <strong className="text-amarillo">{CATEGORIAS[b.categoria!].nombre}</strong> y les llega un mail con el comprobante.
          </p>
        ) : (
          <p id="confirmar-bloqueado" className="flex items-start gap-2 text-lg">
            <Lock className="mt-1 size-5 shrink-0 text-amarillo" aria-hidden />
            Para confirmar falta completar {faltan.map((p) => `el paso ${p}`).join(faltan.length > 2 ? ', ' : ' y ').replace(/, ([^,]+)$/, ' y $1')}.
          </p>
        )}
        <Button size="lg" className="mt-6 w-full sm:w-auto" disabled={!listo} aria-describedby={listo ? undefined : 'confirmar-bloqueado'} onClick={onConfirmar}>
          Confirmar inscripción
        </Button>
      </div>
    </div>
  )
}
