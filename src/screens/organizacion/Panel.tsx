import { ClipboardList, Eye, Gavel, Settings, Trophy, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { BarraPanel } from '@/components/panel/piezas'
import { TabAuditoria } from '@/components/panel/TabAuditoria'
import { TabConfig } from '@/components/panel/TabConfig'
import { TabInscripciones } from '@/components/panel/TabInscripciones'
import { TabJurado } from '@/components/panel/TabJurado'
import { TabRanking } from '@/components/panel/TabRanking'
import { cn } from '@/lib/utils'
import { videoListo } from '@/state/selectors'
import { useDemo } from '@/state/store'

const TABS = [
  { id: 'inscripciones', label: 'Inscripciones', icon: Users },
  { id: 'jurado', label: 'Jurado', icon: Gavel },
  { id: 'ranking', label: 'Ranking', icon: Trophy },
  { id: 'auditoria', label: 'Auditoría', icon: ClipboardList },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
] as const

type TabId = (typeof TABS)[number]['id']

/** Panel de la organización (y de la auditoría, en solo lectura): inscripciones, jurado, ranking, auditoría y configuración. */
export function Panel() {
  const [params, setParams] = useSearchParams()
  const tab: TabId = TABS.some((t) => t.id === params.get('tab')) ? (params.get('tab') as TabId) : 'inscripciones'
  const sesion = useDemo((s) => s.sesion)
  const soloLectura = sesion?.rol === 'auditor'
  const procesando = useDemo((s) => s.inscripciones.some((i) => !videoListo(i)))
  const [ahora, setAhora] = useState(() => Date.now())

  // Mientras haya videos "procesándose", el panel se refresca para mostrar cuando pasan a listos.
  useEffect(() => {
    if (!procesando) return
    const t = setInterval(() => setAhora(Date.now()), 2000)
    return () => clearInterval(t)
  }, [procesando])

  return (
    <div className="min-h-dvh bg-bg">
      <BarraPanel titulo={soloLectura ? 'Auditoría' : 'Panel de la organización'} />
      <nav aria-label="Secciones del panel" className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-5 sm:px-8">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setParams({ tab: t.id })}
              aria-current={tab === t.id ? 'page' : undefined}
              className={cn('-mb-px inline-flex h-12 shrink-0 items-center gap-2 border-b-[3px] px-3 text-sm font-bold transition', tab === t.id ? 'border-rosa-fuerte text-fg' : 'border-transparent text-muted hover:text-fg')}
            >
              <t.icon className="size-4" aria-hidden /> {t.label}
            </button>
          ))}
        </div>
      </nav>
      <main className="mx-auto max-w-[1280px] px-5 py-8 pb-28 sm:px-8">
        {soloLectura && (
          <p className="mb-6 flex items-center gap-2 rounded-2xl bg-violeta/10 px-4 py-3 text-sm font-semibold text-violeta-fuerte">
            <Eye className="size-4" aria-hidden /> Modo auditoría: ves todo, no podés cambiar nada.
          </p>
        )}
        {tab === 'inscripciones' && <TabInscripciones ahora={ahora} soloLectura={soloLectura} />}
        {tab === 'jurado' && <TabJurado ahora={ahora} soloLectura={soloLectura} />}
        {tab === 'ranking' && <TabRanking ahora={ahora} soloLectura={soloLectura} />}
        {tab === 'auditoria' && <TabAuditoria />}
        {tab === 'configuracion' && <TabConfig soloLectura={soloLectura} />}
      </main>
    </div>
  )
}
