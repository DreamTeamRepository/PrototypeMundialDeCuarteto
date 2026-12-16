import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router'
import { RequiereRol } from '@/components/panel/RequiereRol'
import { DemoPill } from '@/components/site/DemoPill'
import { SiteLayout } from '@/components/site/SiteLayout'
import { Toaster } from '@/components/ui/overlay'
import { ANUNCIO } from '@/lib/modo'
import { tickDemo } from '@/state/actions'
import { Categorias } from '@/screens/Categorias'
import { Inicio } from '@/screens/Inicio'
import { Reglamento } from '@/screens/Reglamento'
import { Inscripcion } from '@/screens/inscripcion/Inscripcion'
import { Jurado } from '@/screens/jurado/Jurado'
import { Login } from '@/screens/Login'
import { Panel } from '@/screens/organizacion/Panel'

function Raiz() {
  // Lo que en el sitio real hace el servidor: cuando un video nuevo termina de procesarse, entra solo al reparto.
  useEffect(() => {
    if (ANUNCIO) return
    const t = setInterval(tickDemo, 3000)
    return () => clearInterval(t)
  }, [])
  return (
    <>
      <Outlet />
      {!ANUNCIO && <DemoPill />}
      <Toaster />
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <Raiz />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { path: '/', element: <Inicio /> },
          { path: '/categorias', element: <Categorias /> },
          { path: '/reglamento', element: <Reglamento /> },
        ],
      },
      // En la landing de anuncio la inscripción, el login y los paneles no existen: cualquier enlace viejo vuelve al inicio.
      ...(ANUNCIO
        ? []
        : [
            { path: '/inscripcion', element: <Inscripcion /> },
            { path: '/login', element: <Login /> },
            {
              path: '/organizacion',
              element: (
                <RequiereRol roles={['organizacion', 'auditor']}>
                  <Panel />
                </RequiereRol>
              ),
            },
            {
              path: '/jurado',
              element: (
                <RequiereRol roles={['jurado']}>
                  <Jurado />
                </RequiereRol>
              ),
            },
          ]),
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  )
}
