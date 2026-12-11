import { Link } from 'react-router'
import { TERMINOS } from '@/data/reglamento'
import type { Borrador } from '@/data/types'
import { editarBorrador } from '@/state/actions'
import { Casilla } from './campos'

type Clave = keyof Borrador['aceptaciones']

/** Paso 3 · Términos y condiciones: texto completo y casillas "Leí y acepto". Obligatorias. */
export function PasoTerminos({ b, mostrarErrores }: { b: Borrador; mostrarErrores: boolean }) {
  const set = (k: Clave) => (v: boolean) => editarBorrador((x) => ({ ...x, aceptaciones: { ...x.aceptaciones, [k]: v } }))
  const a = b.aceptaciones
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold" id="terminos-titulo">
          Bases y condiciones del campeonato
        </h3>
        <div tabIndex={0} role="region" aria-labelledby="terminos-titulo" className="mt-2 max-h-80 overflow-y-auto rounded-2xl bg-surface p-5 text-[15px] leading-relaxed ring-1 ring-line">
          <p className="mb-3 rounded-lg bg-amarillo/25 px-3 py-2 text-sm">Borrador de ejemplo: el texto oficial está en desarrollo.</p>
          {TERMINOS.map((t, i) => (
            <p key={i} className={/^\d+\. /.test(t) ? 'mt-4 font-bold first:mt-0' : 'mt-1.5'}>
              {t.replace(/\[|\]/g, '')}
            </p>
          ))}
        </div>
        <Link to="/reglamento" target="_blank" className="mt-2 inline-block text-sm font-semibold underline underline-offset-4">
          Abrir el reglamento completo en otra pestaña
        </Link>
      </div>
      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-bold">Para seguir, los dos integrantes tienen que aceptar:</legend>
        <Casilla id="acepta-reglamento" checked={a.reglamento} onChange={set('reglamento')} error={mostrarErrores && !a.reglamento}>
          <strong>Leímos y aceptamos el reglamento</strong> del Mundial de Baile de Cuarteto.
        </Casilla>
        <Casilla id="acepta-imagen" checked={a.imagen} onChange={set('imagen')} error={mostrarErrores && !a.imagen}>
          <strong>Autorizamos el uso de nuestra imagen</strong> y del video para difundir el campeonato.
        </Casilla>
        <Casilla id="acepta-datos" checked={a.datos} onChange={set('datos')} error={mostrarErrores && !a.datos}>
          <strong>Aceptamos el tratamiento de nuestros datos personales</strong> para gestionar el campeonato (Ley 25.326).
        </Casilla>
      </fieldset>
    </div>
  )
}
