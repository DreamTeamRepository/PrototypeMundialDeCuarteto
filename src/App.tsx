import { MotionConfig } from 'motion/react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router'
import { DemoPill } from '@/components/site/DemoPill'
import { SiteLayout } from '@/components/site/SiteLayout'
import { Toaster } from '@/components/ui/overlay'
import { ANUNCIO } from '@/lib/modo'
import { Categorias } from '@/screens/Categorias'
import { Inicio } from '@/screens/Inicio'
import { Reglamento } from '@/screens/Reglamento'
import { Inscripcion } from '@/screens/inscripcion/Inscripcion'
import { Panel } from '@/screens/organizacion/Panel'

function Raiz() {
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
      // En la landing de anuncio la inscripción y el panel no existen: cualquier enlace viejo vuelve al inicio.
      ...(ANUNCIO ? [] : [{ path: '/inscripcion', element: <Inscripcion /> }, { path: '/organizacion', element: <Panel /> }]),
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
