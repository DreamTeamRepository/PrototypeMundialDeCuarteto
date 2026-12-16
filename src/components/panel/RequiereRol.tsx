import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import type { Rol } from '@/data/types'
import { useDemo } from '@/state/store'

/** Deja pasar solo con una sesión de alguno de esos roles; si no, al login (y de vuelta acá al entrar). */
export function RequiereRol({ roles, children }: { roles: Rol[]; children: ReactNode }) {
  const sesion = useDemo((s) => s.sesion)
  const { pathname, search } = useLocation()
  if (!sesion || !roles.includes(sesion.rol)) return <Navigate to={`/login?desde=${encodeURIComponent(pathname + search)}`} replace />
  return children
}
