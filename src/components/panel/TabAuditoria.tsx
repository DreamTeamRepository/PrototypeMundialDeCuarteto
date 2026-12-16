import { Lock, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { fechaConHora } from '@/lib/fechas'
import { normalize } from '@/lib/utils'
import { useDemo } from '@/state/store'

/** Pestaña del registro de auditoría: todo lo que pasó, quién y cuándo. Solo se agregan filas. */
export function TabAuditoria() {
  const auditoria = useDemo((s) => s.auditoria)
  const [q, setQ] = useState('')
  const visibles = useMemo(() => {
    const t = normalize(q.trim())
    return t ? auditoria.filter((a) => normalize(`${a.usuario} ${a.accion} ${a.detalle}`).includes(t)) : auditoria
  }, [auditoria, q])
  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo text-[clamp(2rem,4vw,2.8rem)]">Auditoría</h1>
          <p className="mt-1 flex items-center gap-1.5 text-muted">
            <Lock className="size-4" aria-hidden /> Registro inalterable: solo se agregan filas. Nadie, ni la organización, puede editarlo o borrarlo.
          </p>
        </div>
        <label className="relative block">
          <span className="sr-only">Buscar en el registro</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: código, jurado, acción" className="h-11 w-full rounded-full border-2 border-line bg-surface pr-4 pl-10 text-sm focus:border-tinta focus:outline-none sm:w-72" />
        </label>
      </div>
      <div className="mt-6 overflow-hidden rounded-[24px] bg-surface ring-1 ring-line">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Registro de auditoría ({visibles.length} filas)</caption>
          <thead className="bg-crema-2/60 text-xs tracking-[0.1em] text-muted uppercase">
            <tr>
              <th scope="col" className="px-5 py-3 font-bold">Cuándo</th>
              <th scope="col" className="px-5 py-3 font-bold">Quién</th>
              <th scope="col" className="px-5 py-3 font-bold">Qué</th>
              <th scope="col" className="hidden px-5 py-3 font-bold md:table-cell">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {visibles.slice(0, 200).map((a) => (
              <tr key={a.id} className="border-t border-line align-top">
                <td className="px-5 py-3 whitespace-nowrap text-muted tabular-nums">{fechaConHora(a.fecha)}</td>
                <td className="px-5 py-3 font-semibold">{a.usuario}</td>
                <td className="px-5 py-3">
                  <span className="font-bold">{a.accion}</span>
                  <span className="block text-muted md:hidden">{a.detalle}</span>
                </td>
                <td className="hidden px-5 py-3 text-muted md:table-cell">{a.detalle}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibles.length === 0 && <p className="px-5 py-12 text-center text-muted">No hay filas que coincidan.</p>}
      </div>
      <p className="mt-2 text-xs text-muted">En el sitio real también se guarda la IP y la tabla no admite cambios ni borrados a nivel de base de datos.</p>
    </>
  )
}
