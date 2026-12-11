import { motion } from 'motion/react'
import { ArrowUpRight, Award, Download, Film, Search, Star, Users, XCircle, Undo2, MapPinned } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { LogoChico } from '@/components/site/Logo'
import { Badge, Drawer } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { EVENTO } from '@/data/evento'
import type { Estado, Inscripcion } from '@/data/types'
import { edadAl, fechaConHora, fechaLarga } from '@/lib/fechas'
import { cn, formatDuracion, formatMB } from '@/lib/utils'
import { leerVideo } from '@/lib/videos'
import { cambiarEstado } from '@/state/actions'
import { aCsv, ESTADOS, filtrar, nombreDePareja, resumen, type Filtro } from '@/state/selectors'
import { toast, useDemo } from '@/state/store'

const TONO_ESTADO: Record<Estado, string> = {
  recibida: 'bg-crema-2 text-fg',
  preseleccionada: 'bg-amarillo text-tinta',
  finalista: 'bg-turquesa text-tinta',
  'no-seleccionada': 'bg-tinta/8 text-muted line-through decoration-1',
}

function EstadoBadge({ e }: { e: Estado }) {
  return <Badge className={TONO_ESTADO[e]}>{ESTADOS[e].nombre}</Badge>
}

function CategoriaBadge({ c }: { c: Inscripcion['categoria'] }) {
  return <Badge className={c === 'pista' ? 'bg-rosa-fuerte text-white' : 'bg-violeta-fuerte text-white'}>{c === 'pista' ? 'Pista' : 'Escenario'}</Badge>
}

function Kpi({ label, valor, icon: Icon }: { label: string; valor: number; icon: typeof Users }) {
  return (
    <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
      <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.04em] text-muted uppercase sm:text-xs sm:tracking-[0.12em]">
        <Icon className="size-3.5" aria-hidden /> {label}
      </p>
      <p className="titulo mt-2 text-4xl tabular-nums">{valor}</p>
    </div>
  )
}

function VideoInscripcion({ insc }: { insc: Inscripcion }) {
  const [url, setUrl] = useState<string | null>(null)
  const key = insc.video.blobKey
  useEffect(() => {
    if (!key) return
    let u: string | null = null
    void leerVideo(key).then((b) => {
      if (b) setUrl((u = URL.createObjectURL(b)))
    })
    return () => {
      if (u) URL.revokeObjectURL(u)
      setUrl(null)
    }
  }, [key])
  return url ? (
    <video src={url} controls playsInline className="aspect-video w-full rounded-2xl bg-tinta object-contain" aria-label={`Video de ${nombreDePareja(insc)}`} />
  ) : (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-tinta text-center text-crema">
      <img src={insc.categoria === 'pista' ? '/fotos/pista.webp' : '/fotos/escenario.webp'} alt="" className="absolute inset-0 size-full object-cover opacity-35" />
      <p className="relative px-6 text-sm">
        <Film className="mx-auto mb-2 size-8 text-amarillo" aria-hidden />
        {insc.ejemplo ? 'Inscripción de ejemplo: el video no está incluido en la demo.' : 'Video simulado en la demo: no hay archivo para reproducir.'}
      </p>
    </div>
  )
}

function Detalle({ insc }: { insc: Inscripcion }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <CategoriaBadge c={insc.categoria} />
        <EstadoBadge e={insc.estado} />
        <span className="text-sm text-muted">Inscripta el {fechaConHora(insc.creada)}</span>
      </div>
      <VideoInscripcion insc={insc} />
      <p className="text-sm text-muted">
        {insc.video.nombre} · {formatMB(insc.video.bytes)}
        {insc.video.segundos > 0 && ` · ${formatDuracion(insc.video.segundos)}`}
      </p>
      {insc.integrantes.map((i, n) => {
        const r = insc.responsables[n]
        return (
          <section key={n} aria-labelledby={`int-${n}`} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
            <h3 id={`int-${n}`} className="font-bold">
              Integrante {n + 1}: {i.nombre} {i.apellido}
            </h3>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted">DNI</dt>
              <dd>{i.dni}</dd>
              <dt className="text-muted">Nacimiento</dt>
              <dd>
                {fechaLarga(i.nacimiento)} ({edadAl(i.nacimiento, EVENTO.final)} años en la final)
              </dd>
              <dt className="text-muted">Mail</dt>
              <dd className="break-all">{i.email}</dd>
              <dt className="text-muted">Celular</dt>
              <dd>{i.celular}</dd>
              <dt className="text-muted">Ciudad</dt>
              <dd>
                {i.ciudad}, {i.provincia}
              </dd>
            </dl>
            {r && (
              <p className="mt-3 rounded-xl bg-amarillo/25 px-3 py-2 text-sm">
                <strong>Menor de edad.</strong> Autoriza {r.nombre} ({r.vinculo.toLowerCase()}, DNI {r.dni}) · {r.autorizacion}
              </p>
            )}
          </section>
        )
      })}
      <p className="text-sm text-muted">Aceptó el reglamento, el uso de imagen y el tratamiento de datos personales.</p>
    </div>
  )
}

function Acciones({ insc }: { insc: Inscripcion }) {
  const set = (e: Estado, msg: string) => {
    cambiarEstado(insc.id, e)
    toast(msg)
  }
  return (
    <div className="flex flex-wrap gap-2">
      {insc.estado !== 'preseleccionada' && insc.estado !== 'finalista' && (
        <Button size="sm" onClick={() => set('preseleccionada', `${insc.codigo} preseleccionada.`)}>
          <Star className="size-4" aria-hidden /> Preseleccionar
        </Button>
      )}
      {insc.estado !== 'finalista' && (
        <Button size="sm" variant="tinta" onClick={() => set('finalista', `${insc.codigo} es finalista. En el sitio real les llega el aviso por mail.`)}>
          <Award className="size-4" aria-hidden /> Elegir finalista
        </Button>
      )}
      {insc.estado !== 'no-seleccionada' && insc.estado !== 'finalista' && (
        <Button size="sm" variant="ghost" onClick={() => set('no-seleccionada', `${insc.codigo} marcada como no seleccionada.`)}>
          <XCircle className="size-4" aria-hidden /> No seleccionar
        </Button>
      )}
      {insc.estado !== 'recibida' && (
        <Button size="sm" variant="ghost" onClick={() => set('recibida', `${insc.codigo} volvió a "Recibida".`)}>
          <Undo2 className="size-4" aria-hidden /> Volver a recibida
        </Button>
      )}
    </div>
  )
}

/** Panel de la organización: inscriptos, videos, preselección, finalistas y exportación. */
export function Panel() {
  const lista = useDemo((s) => s.inscripciones)
  const [params, setParams] = useSearchParams()
  const [f, setF] = useState<Filtro>({ categoria: 'todas', estado: 'todos', q: '' })
  const verId = params.get('ver')
  const abierta = lista.find((i) => i.id === verId) ?? null
  const visibles = useMemo(() => filtrar(lista, f), [lista, f])
  const r = useMemo(() => resumen(lista), [lista])
  const cerrar = useCallback(() => setParams({}, { replace: true }), [setParams])
  const nuevas = lista.filter((i) => !i.ejemplo).map((i) => i.id)

  const exportar = () => {
    const blob = new Blob([aCsv(visibles)], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `inscripciones-mundial-cuarteto-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
    toast(`Exportadas ${visibles.length} inscripciones a CSV.`)
  }

  return (
    <div className="min-h-dvh bg-bg">
      <header className="bg-tinta text-crema">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="Ir al sitio del campeonato">
              <LogoChico className="text-[13px]" />
            </Link>
            <span className="hidden h-8 w-px bg-white/15 sm:block" aria-hidden />
            <span className="hidden text-sm font-semibold sm:block">Panel de la organización</span>
            <Badge className="bg-amarillo text-tinta">DEMO</Badge>
          </div>
          <Link to="/" className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-crema/85 hover:bg-white/10">
            Ver el sitio <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 py-8 pb-28 sm:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="titulo text-[clamp(2rem,4vw,2.8rem)]">Inscripciones</h1>
            <p className="mt-1 text-muted">
              Convocatoria abierta hasta <span className="pendiente">[fecha a definir]</span> · Final: {EVENTO.fechaCorta}
            </p>
          </div>
          <p className="text-sm text-muted">Inscripciones de ejemplo, ficticias. Las que cargues en la inscripción aparecen acá al instante.</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Kpi label="Inscripciones" valor={r.total} icon={Users} />
          <Kpi label="Pista" valor={r.pista} icon={Users} />
          <Kpi label="Escenario" valor={r.escenario} icon={Users} />
          <Kpi label="Preseleccionadas" valor={r.preseleccionadas} icon={Star} />
          <Kpi label="Finalistas" valor={r.finalistas} icon={Award} />
          <Kpi label="Provincias" valor={r.provincias} icon={MapPinned} />
        </div>

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative block">
              <span className="sr-only">Buscar</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={f.q}
                onChange={(e) => setF({ ...f, q: e.target.value })}
                placeholder="Buscar por nombre, código o ciudad"
                className="h-11 w-full rounded-full border-2 border-line bg-surface pr-4 pl-10 text-sm focus:border-tinta focus:outline-none sm:w-80"
              />
            </label>
            <div className="inline-flex rounded-full bg-surface p-1 ring-1 ring-line" role="group" aria-label="Categoría">
              {(['todas', 'pista', 'escenario'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setF({ ...f, categoria: c })}
                  aria-pressed={f.categoria === c}
                  className={cn('h-9 rounded-full px-4 text-sm font-semibold capitalize transition', f.categoria === c ? 'bg-tinta text-crema' : 'text-muted hover:text-fg')}
                >
                  {c}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              Estado
              <select value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value as Filtro['estado'] })} className="h-11 rounded-full border-2 border-line bg-surface px-4 text-sm focus:border-tinta focus:outline-none">
                <option value="todos">Todos</option>
                {Object.entries(ESTADOS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Button variant="outline" size="sm" onClick={exportar}>
            <Download className="size-4" aria-hidden /> Exportar CSV ({visibles.length})
          </Button>
        </div>

        <div className="mt-5 overflow-hidden rounded-[24px] bg-surface ring-1 ring-line">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Inscripciones ({visibles.length})</caption>
            <thead className="hidden bg-crema-2/60 text-xs tracking-[0.1em] text-muted uppercase md:table-header-group">
              <tr>
                <th scope="col" className="px-5 py-3 font-bold">Código</th>
                <th scope="col" className="px-5 py-3 font-bold">Pareja</th>
                <th scope="col" className="px-5 py-3 font-bold">Categoría</th>
                <th scope="col" className="px-5 py-3 font-bold">Procedencia</th>
                <th scope="col" className="px-5 py-3 font-bold">Video</th>
                <th scope="col" className="px-5 py-3 font-bold">Estado</th>
                <th scope="col" className="px-5 py-3 font-bold">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((i) => (
                <motion.tr layout="position" key={i.id} className={cn('grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-line px-5 py-4 first:border-t-0 md:table-row md:px-0 md:py-0', nuevas.includes(i.id) && 'bg-amarillo/12')}>
                  <td className="col-start-1 row-start-1 text-xs font-bold text-muted tabular-nums md:px-5 md:py-3.5 md:text-sm">
                    {i.codigo}
                    {nuevas.includes(i.id) && <Badge className="ml-2 bg-rosa-fuerte text-white">Nueva</Badge>}
                  </td>
                  <td className="col-span-2 row-start-2 md:px-5 md:py-3.5">
                    <span className="block font-bold">{nombreDePareja(i)}</span>
                    {i.nombrePareja && <span className="block text-muted">“{i.nombrePareja}”</span>}
                    {i.responsables.some(Boolean) && <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold"><span className="size-2 rounded-full bg-amarillo-hondo" aria-hidden />Con menores · autorización adjunta</span>}
                  </td>
                  <td className="col-start-2 row-start-1 justify-self-end md:px-5 md:py-3.5">
                    <CategoriaBadge c={i.categoria} />
                  </td>
                  <td className="col-span-2 text-muted md:px-5 md:py-3.5">
                    {i.integrantes[0].ciudad}, {i.integrantes[0].provincia}
                  </td>
                  <td className="text-muted md:px-5 md:py-3.5">{formatDuracion(i.video.segundos)} min</td>
                  <td className="justify-self-end md:px-5 md:py-3.5">
                    <EstadoBadge e={i.estado} />
                  </td>
                  <td className="col-span-2 mt-2 md:mt-0 md:px-5 md:py-3.5 md:text-right">
                    <Button size="sm" variant="outline" className="h-9 w-full md:w-auto" onClick={() => setParams({ ver: i.id })} aria-label={`Ver la inscripción ${i.codigo} de ${nombreDePareja(i)}`}>
                      Ver
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {visibles.length === 0 && <p className="px-5 py-12 text-center text-muted">No hay inscripciones con esos filtros.</p>}
        </div>
      </main>

      <Drawer
        open={!!abierta}
        onClose={cerrar}
        title={abierta ? `${abierta.codigo} · ${abierta.nombrePareja || nombreDePareja(abierta)}` : ''}
        footer={abierta && <Acciones insc={abierta} />}
      >
        {abierta && <Detalle insc={abierta} />}
      </Drawer>
    </div>
  )
}

