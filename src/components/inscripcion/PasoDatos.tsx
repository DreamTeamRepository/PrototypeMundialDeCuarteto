import { FileCheck2, Sparkles, Upload } from 'lucide-react'
import { CATEGORIAS, EVENTO, PROVINCIAS } from '@/data/evento'
import type { AdultoResponsable, Borrador, CategoriaId, Integrante } from '@/data/types'
import { edadAl } from '@/lib/fechas'
import { cn } from '@/lib/utils'
import { editarBorrador, esMenor, responsableVacio } from '@/state/actions'
import { toast } from '@/state/store'
import { Campo, Seleccion } from './campos'

const EJEMPLO: [Integrante, Integrante] = [
  { nombre: 'Agustina', apellido: 'Bianchi', dni: '40123456', nacimiento: '2001-04-12', email: 'agustina.bianchi@ejemplo.com', celular: '3564 412-345', ciudad: 'San Francisco', provincia: 'Córdoba' },
  { nombre: 'Federico', apellido: 'Bertola', dni: '39876543', nacimiento: '1999-08-30', email: 'federico.bertola@ejemplo.com', celular: '3564 498-765', ciudad: 'San Francisco', provincia: 'Córdoba' },
]

function FichaIntegrante({ n, b, errores }: { n: 0 | 1; b: Borrador; errores: Record<string, string> }) {
  const i = b.integrantes[n]
  const set = (campo: keyof Integrante) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    editarBorrador((x) => {
      const integrantes = [...x.integrantes] as Borrador['integrantes']
      integrantes[n] = { ...integrantes[n], [campo]: e.target.value }
      return { ...x, integrantes }
    })
  const id = (c: string) => `i${n}-${c}`
  const err = (c: string) => errores[`${n}.${c}`]
  const menor = esMenor(i)

  return (
    <fieldset className="rounded-[24px] border-2 border-line bg-surface p-5 sm:p-7">
      <legend className="titulo px-2 text-xl">Integrante {n + 1}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id={id('nombre')} label="Nombre" autoComplete={n === 0 ? 'given-name' : 'off'} value={i.nombre} onChange={set('nombre')} error={err('nombre')} />
        <Campo id={id('apellido')} label="Apellido" autoComplete={n === 0 ? 'family-name' : 'off'} value={i.apellido} onChange={set('apellido')} error={err('apellido')} />
        <Campo id={id('dni')} label="DNI" inputMode="numeric" value={i.dni} onChange={set('dni')} error={err('dni')} ayuda="Sin puntos." />
        <Campo
          id={id('nacimiento')}
          label="Fecha de nacimiento"
          type="date"
          max={EVENTO.final}
          value={i.nacimiento}
          onChange={set('nacimiento')}
          error={err('nacimiento')}
          ayuda={i.nacimiento && !err('nacimiento') ? `${edadAl(i.nacimiento, EVENTO.final)} años el día de la final.` : undefined}
        />
        <Campo id={id('email')} label="Mail" type="email" autoComplete={n === 0 ? 'email' : 'off'} value={i.email} onChange={set('email')} error={err('email')} />
        <Campo id={id('celular')} label="Celular" type="tel" autoComplete={n === 0 ? 'tel' : 'off'} value={i.celular} onChange={set('celular')} error={err('celular')} ayuda="Con característica, sin 0 ni 15." />
        <Campo id={id('ciudad')} label="Ciudad" value={i.ciudad} onChange={set('ciudad')} error={err('ciudad')} />
        <Seleccion id={id('provincia')} label="Provincia" value={i.provincia} onChange={set('provincia')} error={err('provincia')}>
          <option value="">Elegí</option>
          {PROVINCIAS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Seleccion>
      </div>
      {menor && <Responsable n={n} b={b} errores={errores} />}
    </fieldset>
  )
}

function Responsable({ n, b, errores }: { n: 0 | 1; b: Borrador; errores: Record<string, string> }) {
  const r = b.responsables[n] ?? responsableVacio()
  const set = (campo: keyof AdultoResponsable, valor: string) =>
    editarBorrador((x) => {
      const responsables = [...x.responsables]
      responsables[n] = { ...(responsables[n] ?? responsableVacio()), [campo]: valor }
      return { ...x, responsables }
    })
  const id = (c: string) => `r${n}-${c}`
  const err = (c: string) => errores[`r${n}.${c}`]

  return (
    <div className="mt-6 rounded-2xl bg-amarillo/20 p-5 ring-2 ring-amarillo">
      <p className="font-bold">Es menor de edad: necesitamos los datos de un adulto responsable y su autorización firmada.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Campo id={id('nombre')} label="Nombre y apellido del adulto" value={r.nombre} onChange={(e) => set('nombre', e.target.value)} error={err('nombre')} />
        <Campo id={id('dni')} label="DNI del adulto" inputMode="numeric" value={r.dni} onChange={(e) => set('dni', e.target.value)} error={err('dni')} />
        <Seleccion id={id('vinculo')} label="Vínculo" value={r.vinculo} onChange={(e) => set('vinculo', e.target.value)} error={err('vinculo')}>
          <option value="">Elegí</option>
          <option>Madre</option>
          <option>Padre</option>
          <option>Tutor o tutora legal</option>
        </Seleccion>
        <Campo id={id('celular')} label="Celular del adulto" type="tel" value={r.celular} onChange={(e) => set('celular', e.target.value)} error={err('celular')} />
      </div>
      <div className="mt-4">
        <p className="mb-1.5 text-sm font-bold">Autorización firmada</p>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor={id('autorizacion')} className={cn('inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 bg-surface px-4 text-sm font-bold hover:border-tinta', err('autorizacion') ? 'border-danger' : 'border-line')}>
            {r.autorizacion ? <FileCheck2 className="size-4 text-ok" aria-hidden /> : <Upload className="size-4" aria-hidden />}
            {r.autorizacion ? 'Cambiar archivo' : 'Adjuntar PDF o foto'}
          </label>
          <input id={id('autorizacion')} type="file" accept="application/pdf,image/*" className="sr-only" aria-describedby={err('autorizacion') ? `${id('autorizacion')}-error` : undefined} onChange={(e) => e.target.files?.[0] && set('autorizacion', e.target.files[0].name)} />
          {r.autorizacion && <span className="text-sm font-semibold">{r.autorizacion}</span>}
          <button type="button" className="text-sm font-semibold underline underline-offset-4" onClick={() => toast('En el sitio real se descarga el modelo de autorización de la organización.', 'info')}>
            Descargar el modelo
          </button>
        </div>
        {err('autorizacion') && (
          <p id={`${id('autorizacion')}-error`} className="mt-1.5 text-sm font-semibold text-danger">
            {err('autorizacion')}
          </p>
        )}
      </div>
    </div>
  )
}

/** Paso 1 · Datos personales de los dos integrantes. Todos obligatorios. */
export function PasoDatos({ b, errores }: { b: Borrador; errores: Record<string, string> }) {
  const elegir = (c: CategoriaId) => editarBorrador((x) => ({ ...x, categoria: c }))
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-sm font-bold">Categoría</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(['pista', 'escenario'] as const).map((c) => {
            const on = b.categoria === c
            return (
              <label
                key={c}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors',
                  on ? (c === 'pista' ? 'border-rosa-fuerte bg-rosa-fuerte text-white' : 'border-violeta bg-violeta text-white') : errores.categoria ? 'border-danger bg-surface' : 'border-line bg-surface hover:border-muted',
                )}
              >
                <input type="radio" name="categoria" value={c} checked={on} onChange={() => elegir(c)} className="mt-1 size-4 accent-amarillo" />
                <span>
                  <span className="titulo block text-lg">{CATEGORIAS[c].nombre}</span>
                  <span className={cn('mt-1 block text-sm leading-snug', on ? 'text-white/90' : 'text-muted')}>{CATEGORIAS[c].corta}</span>
                </span>
              </label>
            )
          })}
        </div>
        {errores.categoria && (
          <p id="categoria-error" className="mt-2 text-sm font-semibold text-danger">
            {errores.categoria}
          </p>
        )}
        <p className="mt-3 text-sm text-muted">Si quieren competir en las dos, al terminar pueden inscribirse en la otra con los mismos datos.</p>
      </fieldset>

      <Campo id="pareja" label="Nombre artístico de la pareja (opcional)" value={b.nombrePareja} onChange={(e) => editarBorrador((x) => ({ ...x, nombrePareja: e.target.value }))} ayuda="Si no tienen, se los nombra por sus apellidos." />

      <FichaIntegrante n={0} b={b} errores={errores} />
      <FichaIntegrante n={1} b={b} errores={errores} />

      <button
        type="button"
        onClick={() => editarBorrador((x) => ({ ...x, categoria: x.categoria ?? 'pista', nombrePareja: x.nombrePareja || 'Pura Tunga', integrantes: EJEMPLO, responsables: [null, null] }))}
        className="inline-flex items-center gap-2 rounded-full bg-tinta/5 px-4 py-2 text-sm font-semibold text-muted hover:bg-tinta/10 hover:text-fg"
      >
        <Sparkles className="size-4" aria-hidden /> Completar con datos de ejemplo (demo)
      </button>
    </div>
  )
}
