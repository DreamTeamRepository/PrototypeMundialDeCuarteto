import { useEffect } from 'react'
import { RequiereRol } from '@/components/panel/RequiereRol'
import { DemoPill } from '@/components/site/DemoPill'
import { Jurado } from '@/screens/jurado/Jurado'
import { Panel } from '@/screens/organizacion/Panel'
import { tickDemo } from '@/state/actions'

/*
 * Lo que solo existe en la demo (se carga aparte, con lazy, para que no viaje en la landing de anuncio):
 * el botón de la demo, el reparto automático y las vistas que piden sesión.
 */

/** Botón "Prototipo · demo" y lo que en el sitio real hace el servidor: cuando un video termina de procesarse, entra solo al reparto. */
export function DemoExtras() {
  useEffect(() => {
    const t = setInterval(tickDemo, 3000)
    return () => clearInterval(t)
  }, [])
  return <DemoPill />
}

export function PanelProtegido() {
  return (
    <RequiereRol roles={['organizacion', 'auditor']}>
      <Panel />
    </RequiereRol>
  )
}

export function JuradoProtegido() {
  return (
    <RequiereRol roles={['jurado']}>
      <Jurado />
    </RequiereRol>
  )
}
