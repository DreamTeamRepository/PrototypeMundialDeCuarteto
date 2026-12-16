import { ArrowRight, Eye, Gavel, LayoutDashboard, Mail } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { LogoChico } from '@/components/site/Logo'
import { Badge } from '@/components/ui/overlay'
import { CUENTAS_DEMO } from '@/data/seed'
import type { Rol } from '@/data/types'
import { iniciarSesion } from '@/state/actions'
import { toast } from '@/state/store'

const ICONO: Record<Rol, typeof Eye> = { organizacion: LayoutDashboard, jurado: Gavel, auditor: Eye }
const INICIO: Record<Rol, string> = { organizacion: '/organizacion', jurado: '/jurado', auditor: '/organizacion' }

function LogoGoogle() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9h-4v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z" />
    </svg>
  )
}

/** Ingreso de la organización, el jurado y la auditoría. En la demo se entra con una cuenta de ejemplo. */
export function Login() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const desde = params.get('desde')
  const entrar = (i: number) => {
    const { descripcion: _, ...sesion } = CUENTAS_DEMO[i]
    iniciarSesion(sesion)
    toast(`Entraste como ${sesion.nombre}.`)
    navigate(desde && desde.startsWith(INICIO[sesion.rol]) ? desde : INICIO[sesion.rol], { replace: true })
  }
  const soloDemo = () => toast('En la demo se entra con una de las cuentas de ejemplo de abajo.', 'info')

  return (
    <div className="min-h-dvh bg-tinta px-5 py-10 text-crema">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Ir al sitio del campeonato">
            <LogoChico />
          </Link>
          <Badge className="bg-amarillo text-tinta">DEMO</Badge>
        </div>

        <div className="rounded-[28px] bg-bg p-6 text-fg sm:p-8">
          <h1 className="titulo text-3xl">Ingresar</h1>
          <p className="mt-2 text-sm text-muted">Para la organización, el jurado y la auditoría. Las parejas se inscriben sin cuenta.</p>

          <div className="mt-6 space-y-2.5">
            <button onClick={soloDemo} className="flex h-12 w-full items-center justify-center gap-3 rounded-full border-2 border-line bg-surface font-semibold hover:border-tinta">
              <LogoGoogle /> Entrar con Google
            </button>
            <button onClick={soloDemo} className="flex h-12 w-full items-center justify-center gap-3 rounded-full border-2 border-line bg-surface font-semibold hover:border-tinta">
              <Mail className="size-5" aria-hidden /> Entrar con mail y contraseña
            </button>
          </div>

          <div className="mt-7 border-t border-line pt-6">
            <h2 className="text-xs font-bold tracking-[0.18em] text-muted uppercase">Cuentas de demo</h2>
            <p className="mt-1 text-sm text-muted">Cualquiera puede entrar: elegí una y probá lo que ve cada rol.</p>
            <ul className="mt-4 space-y-2">
              {CUENTAS_DEMO.map((c, i) => {
                const Icono = ICONO[c.rol]
                return (
                  <li key={c.email}>
                    <button onClick={() => entrar(i)} className="group flex w-full items-center gap-3 rounded-2xl bg-surface px-4 py-3 text-left ring-1 ring-line transition hover:ring-2 hover:ring-tinta">
                      <Icono className="size-5 shrink-0 text-rosa-texto" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{c.nombre}</span>
                        <span className="block text-xs text-muted">{c.descripcion}</span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
        <p className="text-center text-xs text-crema/70">En el sitio real: tu cuenta de Google o tu mail. Los jurados entran por invitación.</p>
      </div>
    </div>
  )
}
